<script lang="ts">
  // One keyboard's shortcut words: typing a trigger on this keyboard offers its replacement first.
  // The list belongs to the signed-in account; signed out, the field only says how to get it.
  import { Button, LineText, LineTextBox } from '@legitminh/keyflow';
  import { t } from './copy.svelte';
  import { account, accountsConfigured } from './account.svelte';
  import { keyboards, type KeyboardProfile } from './keyboards.svelte';
  import { applicable, validTrigger } from './shortcuts';
  let { profile, name }: { profile: KeyboardProfile; name: string } = $props();
  let list = $derived(applicable(keyboards.state.shortcuts, profile, keyboards.state.profiles));
  let trigger = $state('');
  let replacement = $state('');
  let ready = $derived(validTrigger(trigger.trim()) && replacement.length > 0);
  async function add() {
    if (!ready || account.busy) return;
    if (await account.add(profile, trigger, replacement)) { trigger = ''; replacement = ''; }
  }
</script>

<div class="shortcuts" role="group" aria-label={t('shortcuts') + ': ' + name}>
  <div class="field"><span class="label">{t('shortcuts')}</span>
    {#if !account.signedIn}<span class="muted">{accountsConfigured ? t('shortcutsSignIn') : t('accountsUnavailable')}</span>{/if}
  </div>
  {#if account.signedIn}
    <LineText><p class="muted">{t('shortcutsHelp')}</p></LineText>
    {#if list.length}
      <ul class="list">
        {#each list as shortcut (shortcut.id)}
          <li><code>{shortcut.trigger}</code> → <span class="replacement">{shortcut.replacement}</span>
            <Button on_close={() => account.remove(shortcut.id)}>− {t('removeShortcut')}</Button></li>
        {/each}
      </ul>
    {/if}
    <div class="field">
      <LineTextBox bind:value={trigger} label={t('shortcutTrigger')} placeholder={t('shortcutTrigger')}
        autocapitalize="off" spellcheck={false} />
      <span aria-hidden="true">→</span>
      <LineTextBox bind:value={replacement} label={t('shortcutReplacement')} placeholder={t('shortcutReplacement')} onexit={add} />
      <Button on_close={add}><span class:faded={!ready}>+ {t('addShortcut')}</span></Button>
    </div>
  {/if}
</div>

<style>
  .field { display: flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; min-height: var(--min-box); }
  .label { flex: 0 0 16ch; font-size: .8em; opacity: .65; }
  .muted { opacity: .65; font-size: .9em; }
  .list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
  .list li { display: flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; min-height: var(--min-box); }
  .replacement { overflow-wrap: anywhere; }
  .faded { opacity: .45; }
</style>
