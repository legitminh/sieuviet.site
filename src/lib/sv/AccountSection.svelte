<script lang="ts">
  // Optional sign-in: an emailed code, or Google. Shortcut words (each keyboard's card) need it.
  import { Button, LineText, LineTextBox } from '@legitminh/keyflow';
  import { t } from './copy.svelte';
  import { account, accountsConfigured } from './account.svelte';
  let email = $state('');
  let code = $state('');
  const submitEmail = () => { if (!account.busy && email.trim()) void account.sendCode(email); };
  const submitCode = () => { if (!account.busy && code.trim()) void account.verifyCode(code).then(() => { code = ''; }); };
</script>

<div class="account" role="group" aria-label={t('account')}>
  <div class="field"><span class="label">{t('account')}</span>
    {#if account.account}
      <span class="who">{t('signedInAs', { email: account.account.email || account.account.userID })}</span>
      <Button on_close={() => account.signOut()}>{t('signOut')}</Button>
    {/if}
  </div>
  <LineText><p class="muted">{accountsConfigured ? t('accountHelp') : t('accountsUnavailable')}</p></LineText>
  {#if accountsConfigured && !account.account}
    {#if account.step === 'start'}
      <div class="field">
        <LineTextBox bind:value={email} label={t('email')} placeholder={t('email')} autocomplete="email" inputmode="email"
          autocapitalize="off" spellcheck={false} onexit={submitEmail} />
        <Button on_close={submitEmail}>{t('sendCode')}</Button>
      </div>
      <div class="field"><Button on_close={() => account.google()}>{t('continueWithGoogle')}</Button></div>
    {:else}
      <LineText><p>{t('codeSentTo', { email: account.email })}</p></LineText>
      <div class="field">
        <LineTextBox bind:value={code} label={t('signInCode')} placeholder={t('signInCode')} autocomplete="one-time-code"
          inputmode="numeric" spellcheck={false} onexit={submitCode} />
        <Button on_close={submitCode}>{t('signIn')}</Button>
        <Button on_close={() => account.cancelCode()}>{t('useAnotherEmail')}</Button>
      </div>
    {/if}
  {/if}
  {#if account.busy}<p class="muted" aria-live="polite">…</p>{/if}
  {#if account.error}<p class="error" role="alert">{t(account.error.key)}: {account.error.detail}</p>{/if}
</div>

<style>
  .field { display: flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; min-height: var(--min-box); }
  .label { min-width: 14ch; font-size: .8em; opacity: .65; }
  .muted { opacity: .65; font-size: .9em; }
  .who { font-weight: 700; }
  .error { font-size: .9em; text-decoration: underline wavy; text-underline-offset: .25em; }
</style>
