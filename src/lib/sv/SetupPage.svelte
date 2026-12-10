<script lang="ts">
  import { Button, LineText } from '@legitminh/keyflow';
  import { keyboards } from './keyboards.svelte';
  import { ui } from './copy.svelte';
  import type { Page } from './Nav.svelte';

  // First-run setup in the Mac app: the app reports whether macOS has siêw việt among its
  // input sources and whether it is in use, and each step completes as soon as the user does it.
  let { go }: { go: (page: Page) => void } = $props();
  const copy = {
    vi: {
      title: 'cài đặt siêw việt', lead: 'ba bước để gõ siêw việt trong mọi ứng dụng. mỗi bước tự hoàn tất khi bạn làm xong.',
      addTitle: 'thêm siêw việt vào macos', open: 'mở cài đặt bàn phím',
      add: ['bấm nút trên: cài đặt hệ thống mở trang bàn phím.', 'ở mục nhập văn bản (text input), bấm sửa… (edit…) cạnh nguồn đầu vào.',
        'bấm + ở góc dưới bên trái.', 'chọn tiếng việt, chọn siêw việt, rồi bấm thêm (add).'],
      waiting: 'đang chờ macos…', addDone: 'macos đã có siêw việt.',
      useTitle: 'dùng siêw việt', use: 'dùng siêw việt ngay',
      useHelp: 'về sau, đổi nguồn đầu vào bằng menu nhập liệu trên thanh menu, phím 🌐 hoặc control-dấu cách.', useDone: 'siêw việt đang được dùng.',
      tryTitle: 'gõ thử', ready: 'xong. gõ trong bất kỳ ứng dụng nào; phím chuyển đổi giữa các bàn phím của bạn.',
      try: 'thử bàn phím', manage: 'quản lý bàn phím', later: 'cài đặt sau'
    },
    en: {
      title: 'set up siêw việt', lead: 'three steps to type siêw việt in every app. each step completes by itself once you do it.',
      addTitle: 'add siêw việt to macos', open: 'open keyboard settings',
      add: ['press the button above: system settings opens on keyboard.', 'under text input, click edit… next to input sources.',
        'click + at the bottom left.', 'choose vietnamese, then siêw việt, then add.'],
      waiting: 'waiting for macos…', addDone: 'macos has siêw việt.',
      useTitle: 'use siêw việt', use: 'use siêw việt now',
      useHelp: 'later, switch input sources from the input menu in the menu bar, the 🌐 key or control-space.', useDone: 'siêw việt is in use.',
      tryTitle: 'try it', ready: 'done. type in any app; the switch key moves between your keyboards.',
      try: 'try the keyboard', manage: 'manage keyboards', later: 'set up later'
    },
    zh: {
      title: '设置 siêw việt', lead: '三步即可在所有应用中输入 siêw việt。完成每一步后会自动进入下一步。',
      addTitle: '把 siêw việt 添加到 macos', open: '打开键盘设置',
      add: ['按上面的按钮：系统设置会打开键盘页面。', '在文字输入（text input）下，点按输入法旁边的编辑…（edit…）。',
        '点按左下角的 +。', '选择越南语，再选择 siêw việt，然后点按添加（add）。'],
      waiting: '正在等待 macos…', addDone: 'macos 已添加 siêw việt。',
      useTitle: '使用 siêw việt', use: '立即使用 siêw việt',
      useHelp: '以后可以用菜单栏中的输入法菜单、🌐 键或 control-空格切换输入法。', useDone: '正在使用 siêw việt。',
      tryTitle: '试一试', ready: '完成。在任何应用中输入；切换键可以在你的键盘之间切换。',
      try: '试用键盘', manage: '管理键盘', later: '稍后设置'
    },
    'zh-Hant': {
      title: '設定 siêw việt', lead: '三步即可在所有應用中輸入 siêw việt。完成每一步後會自動進入下一步。',
      addTitle: '把 siêw việt 新增到 macos', open: '開啟鍵盤設定',
      add: ['按上面的按鈕：系統設定會開啟鍵盤頁面。', '在文字輸入（text input）下，點按輸入法旁邊的編輯…（edit…）。',
        '點按左下角的 +。', '選擇越南語，再選擇 siêw việt，然後點按新增（add）。'],
      waiting: '正在等待 macos…', addDone: 'macos 已新增 siêw việt。',
      useTitle: '使用 siêw việt', use: '立即使用 siêw việt',
      useHelp: '以後可以用選單欄中的輸入法選單、🌐 鍵或 control-空格切換輸入法。', useDone: '正在使用 siêw việt。',
      tryTitle: '試一試', ready: '完成。在任何應用中輸入；切換鍵可以在你的鍵盤之間切換。',
      try: '試用鍵盤', manage: '管理鍵盤', later: '稍後設定'
    }
  } as const;
  let c = $derived(copy[ui.language]);
  let enabled = $derived(keyboards.setup?.enabled ?? false);
  let selected = $derived(keyboards.setup?.selected ?? false);
  /** 0: add to macOS, 1: use it, 2: try it. */
  let step = $derived(!enabled ? 0 : !selected ? 1 : 2);
</script>

<main class="setup">
  <LineText><h1>{c.title}</h1></LineText>
  <LineText><p>{c.lead}</p></LineText>

  <ol class="steps">
    <li class:done={step > 0} class:current={step === 0} aria-current={step === 0 ? 'step' : undefined}>
      <LineText><h2><span class="mark">{step > 0 ? '✓' : '1'}</span> {c.addTitle}</h2></LineText>
      {#if step === 0}
        <div class="actions"><Button on_close={() => keyboards.action('openKeyboardSettings')}>{c.open} ↗</Button></div>
        <ol class="how">
          {#each c.add as line}<li><LineText><p>{line}</p></LineText></li>{/each}
        </ol>
        <LineText><p class="status" role="status">{c.waiting}</p></LineText>
      {:else}
        <LineText><p class="status">{c.addDone}</p></LineText>
      {/if}
    </li>

    <li class:done={step > 1} class:current={step === 1} aria-current={step === 1 ? 'step' : undefined}>
      <LineText><h2><span class="mark">{step > 1 ? '✓' : '2'}</span> {c.useTitle}</h2></LineText>
      {#if step === 1}
        <div class="actions"><Button on_close={() => keyboards.action('selectInputSource')}>{c.use}</Button></div>
      {/if}
      {#if step >= 1}
        <LineText><p class="status" role={step === 1 ? 'status' : undefined}>{step > 1 ? c.useDone : c.waiting}</p></LineText>
        <LineText><p>{c.useHelp}</p></LineText>
      {/if}
    </li>

    <li class:current={step === 2} aria-current={step === 2 ? 'step' : undefined}>
      <LineText><h2><span class="mark">3</span> {c.tryTitle}</h2></LineText>
      {#if step === 2}
        <LineText><p>{c.ready}</p></LineText>
        <div class="actions">
          <Button on_close={() => go('try')}>{c.try} →</Button>
          <Button on_close={() => go('keyboards')}>{c.manage} →</Button>
        </div>
      {/if}
    </li>
  </ol>

  {#if step < 2}
    <div class="actions later"><Button on_close={() => go('keyboards')}>{c.later}</Button></div>
  {/if}
</main>

<style>
  main { width: min(100%, 48rem); margin: 0 auto; padding: 0 calc(var(--min-box) / 2) calc(var(--min-box) * 2); box-sizing: border-box; }
  h1 { margin: 1em 0 .2em; font-size: clamp(1.8rem, 5vw, 3rem); letter-spacing: -.04em; }
  h2 { margin: 0; font-size: 1em; }
  .steps { list-style: none; padding: 0; margin: 1.5em 0 0; display: grid; gap: calc(var(--min-box) / 2); }
  .steps > li { padding: calc(var(--min-box) / 3) calc(var(--min-box) / 2); border-radius: 6px; opacity: .5;
    border: 1px solid color-mix(in srgb, var(--primary) 20%, transparent); }
  .steps > li.current { opacity: 1; border-color: var(--primary); }
  .steps > li.done { opacity: .8; }
  .mark { display: inline-block; min-width: 1.5em; font-weight: 700; }
  .done .mark { color: var(--primary); }
  .how { margin: .3em 0; padding-left: 2.4em; }
  .how p { margin: .2em 0; }
  .actions { min-height: var(--min-box); display: flex; flex-wrap: wrap; align-items: center; gap: 0 .5rem; margin: .4em 0; }
  .status { opacity: .75; font-style: italic; }
  .later { margin-top: 1em; }
</style>
