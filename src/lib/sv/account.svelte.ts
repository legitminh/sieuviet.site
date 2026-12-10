// Optional sign-in (an emailed code, or Google) and the account's shortcut words, kept in Supabase.
// Everything goes through Supabase's REST endpoints with fetch, so no client library is bundled.
// The session and the shortcut list live in the keyboard state: a native host stores the session
// privately and hands the shortcut list to its keyboards; signing out empties the list.
// Configure with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY at build time (see supabase/README.md).
import { keyboards, type KeyboardLanguage } from './keyboards.svelte';
import { normalizeShortcuts, validShortcut, type Account, type Shortcut } from './shortcuts';
export type { Account } from './shortcuts';

const supabaseURL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';
/** Whether this build can sign in at all. */
export const accountsConfigured = !!(supabaseURL && anonKey);
/** Native hosts finish Google sign-in at this address (ASWebAuthenticationSession, an Android intent filter). */
export const nativeCallback = 'sieuviet-auth://callback';
const verifierKey = 'sieuviet:pkce-verifier';

type AuthResponse = { access_token: string; refresh_token: string; expires_in?: number; expires_at?: number;
  user?: { id: string; email?: string } };

class AccountError extends Error {
  constructor(message: string, readonly status = 0) { super(message); }
}

function toAccount(value: AuthResponse): Account {
  if (!value?.access_token || !value.refresh_token || !value.user?.id) throw new AccountError('incomplete session');
  return { userID: value.user.id, email: value.user.email ?? '', accessToken: value.access_token, refreshToken: value.refresh_token,
    expiresAt: value.expires_at ?? Math.floor(Date.now() / 1000) + (value.expires_in ?? 3600) };
}

const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function randomVerifier() {
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  return base64url(bytes);
}
/** S256 where the page is a secure context; app pages on a custom scheme may not be, and use plain. */
async function challenge(verifier: string): Promise<{ value: string; method: 's256' | 'plain' }> {
  try {
    if (globalThis.crypto?.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
      return { value: base64url(new Uint8Array(digest)), method: 's256' };
    }
  } catch { /* fall through */ }
  return { value: verifier, method: 'plain' };
}
const remember = (key: string, value: string | null) => {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* private mode */ }
};
const recall = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };

type Row = { id: string; keyboard_id: string; language: KeyboardLanguage; trigger: string; replacement: string };
const fromRow = (row: Row): Shortcut => ({ id: row.id, keyboardID: row.keyboard_id, language: row.language, trigger: row.trigger, replacement: row.replacement });
const toRow = (shortcut: Shortcut): Row => ({ id: shortcut.id, keyboard_id: shortcut.keyboardID, language: shortcut.language,
  trigger: shortcut.trigger, replacement: shortcut.replacement });

class AccountStore {
  /** "code": a code was emailed to `email` and the page waits for it. */
  step = $state<'start' | 'code'>('start');
  email = $state('');
  busy = $state(false);
  /** The last failure, as a short message key for the page and the server's own words. */
  error = $state<{ key: 'accountFailed' | 'codeFailed' | 'syncFailed' | 'duplicateTrigger'; detail: string } | null>(null);
  account = $derived(keyboards.state.account);
  signedIn = $derived(!!keyboards.state.account);
  private refreshing: Promise<Account | null> | null = null;

  /** Once at start: finish a Google redirect (website), then bring the shortcut list up to date. */
  async start() {
    if (typeof window === 'undefined' || !accountsConfigured) return;
    window.sieuvietAuthCallback = (url: string) => { void this.finishRedirect(url); };
    const params = new URLSearchParams(location.search);
    if (params.has('code') || params.has('error_description')) {
      const url = location.href;
      history.replaceState(null, '', location.pathname + '#settings');
      await this.finishRedirect(url);
      return;
    }
    if (this.signedIn) await this.sync();
  }

  private async call<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set('apikey', anonKey);
    headers.set('Authorization', `Bearer ${token ?? anonKey}`);
    if (init.body) headers.set('Content-Type', 'application/json');
    const response = await fetch(supabaseURL + path, { ...init, headers });
    const text = await response.text();
    const body = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;
    if (!response.ok) {
      const detail = typeof body === 'object' && body ? body.msg ?? body.error_description ?? body.message ?? body.error : body;
      throw new AccountError(String(detail ?? response.statusText), response.status);
    }
    return body as T;
  }
  /** A fresh access token, refreshing it near expiry. Signs out when the refresh token is refused. */
  private async token(force = false): Promise<string | null> {
    const account = keyboards.state.account;
    if (!account) return null;
    if (!force && account.accessToken && account.expiresAt - 60 > Date.now() / 1000) return account.accessToken;
    this.refreshing ??= this.call<AuthResponse>('/auth/v1/token?grant_type=refresh_token', { method: 'POST',
      body: JSON.stringify({ refresh_token: account.refreshToken }) })
      .then((value) => { const next = toAccount(value); keyboards.setAccount(next); return next; })
      .catch((error: AccountError) => {
        if (error.status === 400 || error.status === 401) keyboards.setAccount(null);
        throw error;
      })
      .finally(() => { this.refreshing = null; });
    return (await this.refreshing)?.accessToken ?? null;
  }
  /** A data request as the signed-in user; one retry with a new token after a 401. */
  private async data<T>(path: string, init: RequestInit = {}): Promise<T> {
    let token = await this.token();
    if (!token) throw new AccountError('signed out', 401);
    try { return await this.call<T>(path, init, token); }
    catch (error) {
      if ((error as AccountError).status !== 401) throw error;
      token = await this.token(true);
      if (!token) throw error;
      return this.call<T>(path, init, token);
    }
  }
  private async run(key: 'accountFailed' | 'codeFailed' | 'syncFailed', work: () => Promise<void>) {
    this.busy = true; this.error = null;
    try { await work(); }
    catch (error) {
      const detail = (error as Error).message ?? String(error);
      this.error = { key: (error as AccountError).status === 409 || /duplicate|unique/i.test(detail) ? 'duplicateTrigger' : key, detail };
    }
    finally { this.busy = false; }
  }
  private begin(account: Account) {
    keyboards.setAccount(account);
    this.step = 'start';
    return this.sync();
  }

  /** Email the address a six-digit sign-in code (a new address makes an account). */
  sendCode(email: string) {
    return this.run('accountFailed', async () => {
      const address = email.trim();
      if (!/^\S+@\S+\.\S+$/.test(address)) throw new AccountError('invalid email');
      await this.call('/auth/v1/otp', { method: 'POST', body: JSON.stringify({ email: address, create_user: true }) });
      this.email = address;
      this.step = 'code';
    });
  }
  verifyCode(code: string) {
    return this.run('codeFailed', async () => {
      const value = await this.call<AuthResponse>('/auth/v1/verify', { method: 'POST',
        body: JSON.stringify({ type: 'email', email: this.email, token: code.replace(/\s/g, '') }) });
      await this.begin(toAccount(value));
    });
  }
  cancelCode() { this.step = 'start'; this.error = null; }

  /** Google's sign-in page: in the browser tab on the website, in the system's sign-in sheet in the apps. */
  google() {
    return this.run('accountFailed', async () => {
      const verifier = randomVerifier();
      const { value, method } = await challenge(verifier);
      remember(verifierKey, verifier);
      const native = keyboards.platform !== 'web';
      const redirect = native ? nativeCallback : location.origin + location.pathname;
      const url = `${supabaseURL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirect)}` +
        `&code_challenge=${encodeURIComponent(value)}&code_challenge_method=${method}`;
      if (native) keyboards.action('signInWithGoogle', { url, callbackScheme: 'sieuviet-auth' });
      else location.assign(url);
    });
  }
  /** The redirect back from Google, with ?code= (or an error). */
  finishRedirect(url: string) {
    return this.run('accountFailed', async () => {
      const params = new URL(url).searchParams;
      const failure = params.get('error_description') ?? params.get('error');
      if (failure) throw new AccountError(failure);
      const code = params.get('code');
      const verifier = recall(verifierKey);
      remember(verifierKey, null);
      if (!code || !verifier) throw new AccountError('sign-in was not finished');
      const value = await this.call<AuthResponse>('/auth/v1/token?grant_type=pkce', { method: 'POST',
        body: JSON.stringify({ auth_code: code, code_verifier: verifier }) });
      await this.begin(toAccount(value));
    });
  }

  /** Signing out forgets the session and empties this device's shortcut list. */
  async signOut() {
    const account = keyboards.state.account;
    keyboards.setAccount(null);
    this.step = 'start'; this.error = null;
    if (account) try { await this.call('/auth/v1/logout', { method: 'POST' }, account.accessToken); } catch { /* the session is gone here either way */ }
  }

  /** Replace the local list with the account's. */
  sync() {
    return this.run('syncFailed', async () => {
      const rows = await this.data<Row[]>('/rest/v1/shortcuts?select=id,keyboard_id,language,trigger,replacement&order=created_at.asc');
      if (keyboards.state.account) keyboards.setShortcuts(normalizeShortcuts(rows.map(fromRow)));
    });
  }
  /** Add a shortcut to a keyboard. The list changes at once; a failure puts it back. */
  add(keyboard: { id: string; language: KeyboardLanguage }, trigger: string, replacement: string) {
    const shortcut: Shortcut = { id: crypto.randomUUID?.() ?? uuid4(), keyboardID: keyboard.id, language: keyboard.language,
      trigger: trigger.trim(), replacement };
    if (!validShortcut(shortcut)) return Promise.resolve(false);
    if (keyboards.state.shortcuts.some((item) => item.keyboardID === keyboard.id && item.trigger === shortcut.trigger)) {
      this.error = { key: 'duplicateTrigger', detail: shortcut.trigger };
      return Promise.resolve(false);
    }
    const before = keyboards.state.shortcuts;
    keyboards.setShortcuts([...before, shortcut]);
    let saved = true;
    return this.run('syncFailed', async () => {
      try { await this.data('/rest/v1/shortcuts', { method: 'POST', body: JSON.stringify(toRow(shortcut)), headers: { Prefer: 'return=minimal' } }); }
      catch (error) { saved = false; keyboards.setShortcuts(keyboards.state.shortcuts.filter((item) => item.id !== shortcut.id)); throw error; }
    }).then(() => saved);
  }
  update(id: string, change: Partial<Pick<Shortcut, 'trigger' | 'replacement' | 'keyboardID' | 'language'>>) {
    const current = keyboards.state.shortcuts.find((item) => item.id === id);
    if (!current) return Promise.resolve();
    const next = { ...current, ...change, trigger: (change.trigger ?? current.trigger).trim() };
    if (!validShortcut(next)) return Promise.resolve();
    keyboards.setShortcuts(keyboards.state.shortcuts.map((item) => item.id === id ? next : item));
    return this.run('syncFailed', async () => {
      try { await this.data(`/rest/v1/shortcuts?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH',
        body: JSON.stringify({ ...toRow(next), id: undefined, updated_at: new Date().toISOString() }), headers: { Prefer: 'return=minimal' } }); }
      catch (error) { keyboards.setShortcuts(keyboards.state.shortcuts.map((item) => item.id === id ? current : item)); throw error; }
    });
  }
  remove(id: string) {
    const before = keyboards.state.shortcuts;
    const removed = before.find((item) => item.id === id);
    if (!removed) return Promise.resolve();
    keyboards.setShortcuts(before.filter((item) => item.id !== id));
    return this.run('syncFailed', async () => {
      try { await this.data(`/rest/v1/shortcuts?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }); }
      catch (error) { keyboards.setShortcuts([...keyboards.state.shortcuts, removed]); throw error; }
    });
  }
}

function uuid4() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

declare global {
  interface Window {
    /** Called by a native host with the sign-in callback URL (sieuviet-auth://callback?code=…). */
    sieuvietAuthCallback?: (url: string) => void;
  }
}

export const account = new AccountStore();
