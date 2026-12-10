<script lang="ts">
  import { LineText, Link, Button } from '@legitminh/keyflow';
  import { ui } from './copy.svelte';

  let { go }: { go: (page: 'keyboards' | 'try') => void } = $props();
  const copy = {
    vi: {
      intro: 'gõ tiếng việt bằng âm thanh: chọn âm đầu, nguyên âm, âm cuối, rồi thanh.',
      try: 'thử bàn phím', keyboards: 'quản lý bàn phím', install: 'cài đặt', guide: 'cách hoạt động',
      flow: 'mỗi âm tiết có bốn lựa chọn. nhãn trên cùng một phím đổi theo lựa chọn hiện tại.',
      example: 'chào → ch · a · w · huyền (phím j s w f) · muốn → m · uô · n · sắc (phím m o n d)',
      manage: 'siêw việt quản lý một danh sách bàn phím. mỗi bàn phím có ngôn ngữ, bố cục và cách viết riêng. nhấn phím chuyển (mặc định là chạm shift trái) hoặc nút quả địa cầu để chuyển sang bàn phím tiếp theo.',
      cursor: 'trên điện thoại, giữ dấu cách rồi kéo để di chuyển con trỏ. chạm shift để viết hoa chữ tiếp theo, chạm hai lần để khóa chữ hoa; giữ quả địa cầu rồi kéo ra để chọn bàn phím.',
      modes: 'siêw việt là cách viết mặc định (chàw, cwá). quốc ngữ đổi từ đã hoàn tất sang chính tả chuẩn (chào, quá) với cùng quy trình bốn lựa chọn. ai quen telex hoặc VNI có thể gõ bằng kiểu nhập đó.',
      download: 'mã nguồn và bản phát hành', source: 'mã nguồn', portfolio: 'minh.website'
    },
    en: {
      intro: 'type vietnamese by sound: choose an initial, vowel, final, then tone.',
      try: 'try the keyboard', keyboards: 'manage keyboards', install: 'install', guide: 'how it works',
      flow: 'each syllable takes four choices. the label on each physical key changes with the current choice.',
      example: 'chào → ch · a · w · huyền (keys j s w f) · muốn → m · uô · n · sắc (keys m o n d)',
      manage: 'siêw việt manages a list of keyboards. each keyboard has its own language, layout and output. press the switch key (a left shift tap by default) or the globe to move to the next keyboard.',
      cursor: 'on phones, hold space and drag to move the cursor. tap shift to capitalize the next letter, double tap for caps lock; hold the globe and drag out to pick a keyboard.',
      modes: 'siêw việt is the default output (chàw, cwá). quốc ngữ turns completed words into standard spelling (chào, quá) with the same four-choice flow. telex and VNI typists can keep their own input.',
      download: 'source and releases', source: 'source', portfolio: 'minh.website'
    },
    zh: {
      intro: '按读音输入越南语：依次选择声母、元音、韵尾和声调。',
      try: '试用键盘', keyboards: '管理键盘', install: '安装', guide: '工作原理',
      flow: '每个音节需要四次选择。每个实体键上的标签会随当前选择而变化。',
      example: 'chào → ch · a · w · huyền（按键 j s w f）· muốn → m · uô · n · sắc（按键 m o n d）',
      manage: 'siêw việt 管理一个键盘列表。每个键盘都有自己的语言、布局和输出。按切换键（默认轻点左 shift）或地球键切换到下一个键盘。',
      cursor: '在手机上，按住空格并拖动来移动光标。轻点 shift 让下一个字母大写，连按两次锁定大写；按住地球键并向外拖动即可选择键盘。',
      modes: 'siêw việt 是默认输出（chàw、cwá）。quốc ngữ 用同样的四步流程把完成的词转换为标准拼写（chào、quá）。习惯 telex 或 VNI 的用户也可以用这两种输入方式。',
      download: '源代码和发行版', source: '源代码', portfolio: 'minh.website'
    },
    'zh-Hant': {
      intro: '按讀音輸入越南語：依次選擇聲母、母音、韻尾和聲調。',
      try: '試用鍵盤', keyboards: '管理鍵盤', install: '安裝', guide: '工作原理',
      flow: '每個音節需要四次選擇。每個實體鍵上的標籤會隨當前選擇而變化。',
      example: 'chào → ch · a · w · huyền（按鍵 j s w f）· muốn → m · uô · n · sắc（按鍵 m o n d）',
      manage: 'siêw việt 管理一個鍵盤列表。每個鍵盤都有自己的語言、佈局和輸出。按切換鍵（預設輕點左 shift）或地球鍵切換到下一個鍵盤。',
      cursor: '在手機上，按住空格並拖動來移動游標。輕點 shift 讓下一個字母大寫，連按兩次鎖定大寫；按住地球鍵並向外拖動即可選擇鍵盤。',
      modes: 'siêw việt 是預設輸出（chàw、cwá）。quốc ngữ 用同樣的四步流程把完成的詞轉換為標準拼寫（chào、quá）。習慣 telex 或 VNI 的使用者也可以用這兩種輸入方式。',
      download: '原始碼和發行版', source: '原始碼', portfolio: 'minh.website'
    }
  } as const;
  let c = $derived(copy[ui.language]);
</script>

<main class="intro">
  <header class="hero">
    <LineText><p class="eyebrow">★ siêw việt</p></LineText>
    <LineText><h1>{c.intro}</h1></LineText>
    <div class="flow-line">
      <Button on_close={() => go('try')}>{c.try} →</Button> ·
      <Button on_close={() => go('keyboards')}>{c.keyboards} →</Button> ·
      <Link href="#install">{c.install} ↓</Link> · <Link href="https://github.com/legitminh/vietmoi">github ↗</Link>
    </div>
  </header>

  <section id="guide" aria-labelledby="guide-heading">
    <LineText><h2 id="guide-heading">{c.guide}</h2></LineText>
    <div class="guide-grid">
      <article><LineText><h3>1 → 2 → 3 → 4</h3></LineText><LineText><p>{c.flow}</p></LineText><LineText><p><code>{c.example}</code></p></LineText></article>
      <article><LineText><h3>⇧ → ⌨</h3></LineText><LineText><p>{c.manage}</p></LineText><LineText><p>{c.cursor}</p></LineText></article>
      <article><LineText><h3>siêw việt / quốc ngữ</h3></LineText><LineText><p>{c.modes}</p></LineText>
        <div class="flow-line"><Button on_close={() => go('try')}>{c.try} →</Button></div></article>
    </div>
  </section>

  <section id="install" aria-labelledby="install-heading">
    <LineText><h2 id="install-heading">{c.install}</h2></LineText>
    <LineText><p>macos · iphone / ipad · android · windows · ubuntu</p></LineText>
    <div class="flow-line">{c.download}: <Link href="https://github.com/legitminh/vietmoi/releases">github releases ↗</Link></div>
  </section>

  <footer>
    <div class="flow-line"><Link href="https://legitminh.github.io/">← {c.portfolio}</Link> · <Link href="https://github.com/legitminh/sieuviet.site">{c.source} ↗</Link></div>
  </footer>
</main>

<style>
  main { width: min(100%, 72rem); margin: 0 auto; padding: 0 calc(var(--min-box) / 2) calc(var(--min-box) * 2); box-sizing: border-box; }
  .hero { min-height: min(72vh, 42rem); display: flex; flex-direction: column; justify-content: center; }
  h1 { max-width: 20ch; margin: .2em 0; font-size: clamp(2rem, 7vw, 5.5rem); line-height: .98; letter-spacing: -.06em; }
  h2 { margin-top: 2.5em; font-size: clamp(1.5rem, 4vw, 3rem); }
  h3 { margin-bottom: 0; }
  .eyebrow { letter-spacing: .08em; }
  .flow-line { min-height: var(--min-box); display: flex; flex-wrap: wrap; align-items: center; gap: 0 .25rem; }
  .guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: .5rem 1.5rem; }
  .guide-grid article { border-top: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); }
  code { white-space: normal; }
  footer { margin-top: calc(var(--min-box) * 2); border-top: 1px solid color-mix(in srgb, var(--primary) 35%, transparent); }
  @media (max-width: 540px) { main { padding-inline: calc(var(--min-box) / 4); } .hero { min-height: 62vh; } }
</style>
