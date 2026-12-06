// Tutorial copy, kept apart from the shared content.json so the tutorials can grow
// without touching the catalog every app reads. Same three languages, same rules:
// lowercase, short sentences, the interface language picks the text.
import { ui, type Language } from '../copy.svelte';

const copy = {
  tutorial: { vi: 'hướng dẫn', en: 'tutorial', zh: '教程' },
  tutorialFor: { vi: 'hướng dẫn: {name}', en: 'tutorial: {name}', zh: '教程：{name}' },
  play: { vi: 'phát', en: 'play', zh: '播放' },
  pause: { vi: 'dừng', en: 'pause', zh: '暂停' },
  restart: { vi: 'từ đầu', en: 'restart', zh: '重新开始' },
  step: { vi: 'bước tiếp', en: 'next step', zh: '下一步' },
  loading: { vi: 'đang tải bàn phím…', en: 'loading the keyboard…', zh: '正在加载键盘…' },
  failed: { vi: 'không tải được bản minh họa.', en: 'the demo could not load.', zh: '演示无法加载。' },
  typed: { vi: 'văn bản', en: 'text', zh: '文本' },

  // Phases of a Vietnamese syllable, as the demo captions them.
  phase0: { vi: 'âm đầu', en: 'initial', zh: '声母' },
  phase1: { vi: 'nguyên âm', en: 'vowel', zh: '元音' },
  phase2: { vi: 'âm cuối', en: 'final', zh: '韵尾' },
  phase3: { vi: 'thanh', en: 'tone', zh: '声调' },
  pressSpace: { vi: 'dấu cách', en: 'space', zh: '空格' },
  pressMark: { vi: 'dấu câu', en: 'punctuation', zh: '标点' },

  // Per-keyboard typing tutorial.
  typingTitle: { vi: 'cách gõ với {name}', en: 'typing with {name}', zh: '用 {name} 输入' },
  typingFlow: {
    vi: 'mỗi âm tiết là bốn lựa chọn: âm đầu → nguyên âm → âm cuối → thanh. sau mỗi lựa chọn, nhãn trên phím đổi sang các lựa chọn tiếp theo. chọn thanh xong, âm tiết được viết ra kèm một dấu cách.',
    en: 'each syllable is four choices: initial → vowel → final → tone. after each choice, the labels on the keys change to the next set of choices. once you pick the tone, the syllable is written with a space after it.',
    zh: '每个音节有四次选择：声母 → 元音 → 韵尾 → 声调。每次选择后，键上的标签会换成下一组选择。选好声调后，音节连同一个空格一起写出。'
  },
  typingEmpty: {
    vi: '∅ nghĩa là "không có": dùng khi âm tiết không có âm đầu, âm cuối, hoặc mang thanh ngang.',
    en: '∅ means "none": use it when a syllable has no initial, no final, or the level tone.',
    zh: '∅ 表示“没有”：音节没有声母、没有韵尾或是平声时使用。'
  },
  layoutAscii: {
    vi: 'bố cục ascii+ giữ phím ở đúng chỗ của bàn phím qwerty. nhãn trên phím cho biết phím đó chọn gì lúc này.',
    en: 'the ascii+ layout keeps every key where a qwerty keyboard has it. the label on a key says what it chooses right now.',
    zh: 'ascii+ 布局让每个键都留在 qwerty 键盘上的位置。键上的标签显示它此刻选择什么。'
  },
  modeSieuviet: {
    vi: 'kiểu nhập siêw việt chọn theo âm: mỗi âm một lựa chọn. "quốc" là c · uô · c; khi viết ra quốc ngữ, dấu cách chọn "quốc" (các phím thanh vẫn viết cuốc, cuộc…).',
    en: 'siêw việt input picks by sound: one choice per sound. "quốc" is c · uô · c; when writing quốc ngữ, space chooses "quốc" (the tone keys still write cuốc, cuộc…).',
    zh: 'siêw việt 输入按读音选择：每个音一次选择。“quốc” 是 c · uô · c；输出 quốc ngữ 时，空格选择 “quốc”（声调键仍写出 cuốc、cuộc…）。'
  },
  outputSieuviet: {
    vi: 'cách viết siêw việt viết đúng những âm bạn chọn: c · uô · c · sắc → cuốc, c · wa · ∅ · sắc → cwá, ch · a · w · huyền → chàw.',
    en: 'siêw việt output writes the sounds as you chose them: c · uô · c · sắc → cuốc, c · wa · ∅ · sắc → cwá, ch · a · w · huyền → chàw.',
    zh: 'siêw việt 输出按你选择的读音书写：c · uô · c · sắc → cuốc，c · wa · ∅ · sắc → cwá，ch · a · w · huyền → chàw。'
  },
  outputQuocNgu: {
    vi: 'cách viết quốc ngữ đổi mỗi từ đã xong sang chính tả chuẩn: c · wa · ∅ · sắc → quá, ch · a · w · huyền → chào. riêng "quốc" là ngoại lệ: sau c · uô · c, dấu cách chọn "quốc". phần chưa xong vẫn hiện theo âm.',
    en: 'quốc ngữ output turns each finished word into standard spelling: c · wa · ∅ · sắc → quá, ch · a · w · huyền → chào. "quốc" is the exception: after c · uô · c, space chooses "quốc". unfinished text stays phonetic.',
    zh: 'quốc ngữ 输出把每个完成的词转换为标准拼写：c · wa · ∅ · sắc → quá，ch · a · w · huyền → chào。“quốc” 是例外：在 c · uô · c 之后，空格选择 “quốc”。未完成的部分仍按读音显示。'
  },
  typingDemoCaption: {
    vi: 'bàn phím này gõ "xin chào việt nam", từng phím một, đúng như khi bạn gõ.',
    en: 'this keyboard typing "xin chào việt nam", one key at a time, exactly as it does for you.',
    zh: '这个键盘逐键输入 “xin chào việt nam”，和你输入时完全一样。'
  },

  // Input layout, input mode and output: two keyboards side by side.
  layoutTitle: { vi: 'bố cục phím', en: 'input layout', zh: '输入布局' },
  pinyinStandard: {
    vi: 'pinyin chuẩn dùng bàn phím tiếng anh: gõ đủ mọi chữ của pinyin (zhongguo), dấu nháy tách âm tiết (xi\'an). dấu cách chọn từ đầu tiên, phím số chọn từ khác. chọn từ chỉ cho vài âm tiết đầu thì phần còn lại vẫn chờ để chọn tiếp. return viết ra đúng các chữ đã gõ.',
    en: 'standard pinyin uses the english keyboard: type every letter of the pinyin (zhongguo), with an apostrophe to split syllables (xi\'an). space picks the first word, a number picks another. pick a word for only the first syllables and the rest waits for the next pick. return types the letters as they are.',
    zh: '全拼使用英文键盘：输入拼音的每个字母（zhongguo），用撇号分隔音节（xi\'an）。空格选第一个词，数字键选其他词。只选了前几个音节的词时，其余拼音会留着继续选。回车直接输出所打的字母。'
  },
  pinyinShuangpin: {
    vi: 'shuangpin (微软双拼) gõ mỗi âm tiết bằng hai phím: một phím cho thanh mẫu, một phím cho vận mẫu (vsgo → zhongguo). nhãn trên phím cho biết phím đó gõ gì lúc này.',
    en: 'shuangpin (microsoft 双拼) types each syllable with two keys: one for the initial, one for the final (vsgo → zhongguo). the label on a key says what it types right now.',
    zh: '双拼（微软双拼）每个音节只按两个键：一个声母键，一个韵母键（vsgo → zhongguo）。键上的标签显示它此刻输入什么。'
  },
  pinyinCompare: {
    vi: 'cùng một từ 中国, hai cách gõ.',
    en: 'the same word, 中国, both ways.',
    zh: '同一个词“中国”，两种输入方式。'
  },
  arrangementCompare: {
    vi: 'cùng các phím, hai cách xếp. chọn cách nào thì bàn phím của bạn trông như vậy; phím nào vẫn gõ như cũ.',
    en: 'the same keys, two arrangements. the one you pick is how your keyboard looks; every key types the same.',
    zh: '同样的按键，两种排列。你选的排列就是你键盘的样子；每个键的输入都不变。'
  },
  arrangementLines: {
    vi: 'trên máy tính, bảng phím so le lệch từng hàng như bàn phím thật: hàng a lệch một phần tư phím, hàng z ba phần tư. trên điện thoại, so le là bố cục telex của apple, có quả địa cầu thay cho phím emoji và các trang 123 và #+= của apple.',
    en: 'on a computer, the staggered guide offsets each row like a real keyboard: the a row a quarter key, the z row three quarters. on phones, staggered is apple\'s telex layout, with the globe in place of the emoji key and apple\'s 123 and #+= pages.',
    zh: '在电脑上，错列的键盘提示像真实键盘一样逐行错开：a 行错开四分之一键，z 行四分之三键。在手机上，错列就是 apple 的 telex 布局，用地球键代替表情键，并有 apple 的 123 和 #+= 页。'
  },
  modeCompare: {
    vi: 'cùng từ "quốc" với mỗi kiểu nhập.',
    en: 'the word "quốc" with each kind of input.',
    zh: '同一个词 “quốc”，每种输入方式。'
  },
  modeTelex: {
    vi: 'telex gõ chữ viết tự do: aa → â, aw → ă, ow → ơ, uw → ư, dd → đ, rồi s f r x j cho dấu, z bỏ dấu. "quốc" là quoocs. vẫn viết ra siêw việt hoặc quốc ngữ.',
    en: 'telex types written letters freely: aa → â, aw → ă, ow → ơ, uw → ư, dd → đ, then s f r x j for tones and z to remove one. "quốc" is quoocs. it still writes siêw việt or quốc ngữ.',
    zh: 'telex 自由输入书写字母：aa → â，aw → ă，ow → ơ，uw → ư，dd → đ，再用 s f r x j 加声调，z 去掉。“quốc” 是 quoocs。仍可输出 siêw việt 或 quốc ngữ。'
  },
  modeVni: {
    vi: 'VNI dùng số: 6 → â ê ô, 7 → ơ ư, 8 → ă, 9 → đ, 1–5 là sắc huyền hỏi ngã nặng, 0 bỏ dấu. "quốc" là quo61c. vẫn viết ra siêw việt hoặc quốc ngữ.',
    en: 'VNI uses digits: 6 → â ê ô, 7 → ơ ư, 8 → ă, 9 → đ, 1–5 for sắc huyền hỏi ngã nặng, 0 to remove a tone. "quốc" is quo61c. it still writes siêw việt or quốc ngữ.',
    zh: 'VNI 用数字：6 → â ê ô，7 → ơ ư，8 → ă，9 → đ，1–5 为 sắc huyền hỏi ngã nặng，0 去掉声调。“quốc” 是 quo61c。仍可输出 siêw việt 或 quốc ngữ。'
  },
  outputCompare: {
    vi: 'cùng các phím, hai cách viết: siêw việt giữ âm, quốc ngữ đổi sang chính tả chuẩn.',
    en: 'the same keys, two outputs: siêw việt keeps the sounds, quốc ngữ writes standard spelling.',
    zh: '同样的按键，两种输出：siêw việt 保留读音，quốc ngữ 写成标准拼写。'
  },

  // Adaptive punctuation.
  punctuationLines: {
    vi: 'mỗi âm tiết tự thêm một dấu cách. khi bật, dấu , . ? ! ; : gõ ngay sau đó sẽ thay dấu cách ấy rồi thêm một dấu cách mới, nên dấu câu dính vào từ.',
    en: 'every syllable adds its own space. when this is on, a , . ? ! ; : typed right after takes that space\'s place and adds a new one, so the mark sits against the word.',
    zh: '每个音节都会自动加一个空格。开启后，紧接着输入的 , . ? ! ; : 会取代那个空格，然后再加一个新空格，使标点紧贴在词后。'
  },
  punctuationOn: { vi: 'bật', en: 'on', zh: '开' },
  punctuationOff: { vi: 'tắt', en: 'off', zh: '关' },

  // Suggestions.
  suggestionsLines: {
    vi: 'khi bật, phần còn lại của từ hoặc cụm từ hiện phía trên bàn phím. tab hoặc chạm để nhận gợi ý. dấu cách không bao giờ nhận gợi ý, nên bạn không bị đổi chữ ngoài ý muốn.',
    en: 'when on, the rest of a word or phrase shows above the keyboard. tab or a tap accepts it. space never accepts a suggestion, so nothing changes unless you ask.',
    zh: '开启后，键盘上方会显示词或短语的剩余部分。按 tab 或轻点接受建议。空格从不接受建议，所以不会意外改字。'
  },
  suggestionsPick: {
    vi: 'trên máy tính, phím số 1–9 chọn gợi ý có số đó. bấm - rồi một số để gõ chính số đó ("-2" ra "2"), bấm - hai lần để gõ dấu gạch ngang ("- -" ra "-").',
    en: 'on a computer, 1–9 pick the suggestion with that number. press - then a number to type the number itself ("-2" types "2"), and - twice to type a dash ("- -" types "-").',
    zh: '在电脑上，1–9 选择对应编号的建议。先按 - 再按数字可输入数字本身（"-2" 输入 "2"），按两次 - 输入短横线（"- -" 输入 "-"）。'
  },

  // On-screen keyboard and its space bar.
  guideLines: {
    vi: 'trên máy tính, bảng phím hiện nhãn của từng phím khi bạn gõ. tắt nếu bạn đã thuộc phím; phím vẫn gõ như cũ. trên màn hình cảm ứng, bàn phím luôn hiện.',
    en: 'on a computer, the guide shows each key\'s label while you type. turn it off once you know the keys; they type the same. touch screens always show the keyboard.',
    zh: '在电脑上，输入时键盘提示会显示每个键的标签。熟悉按键后可以关闭，按键照常输入。触屏上键盘总是显示。'
  },
  spaceLines: {
    vi: 'trên bàn phím cảm ứng, giữ dấu cách rồi kéo: sang trái hoặc phải để di chuyển con trỏ từng chữ, lên hoặc xuống để đi từng dòng, kể cả dòng tự xuống. thả ra để gõ tiếp.',
    en: 'on the touch keyboard, hold space and drag: left or right moves the cursor a letter at a time, up or down moves it a line at a time, following wrapped lines. let go to keep typing.',
    zh: '在触屏键盘上，按住空格并拖动：左右拖动按字母移动光标，上下拖动按行移动（包括自动换行）。松开后继续输入。'
  },
  spaceLabel: { vi: 'dấu cách', en: 'space', zh: '空格' },

  // Keyboard list and the switch key (a lone left Shift tap by default).
  listLines: {
    vi: 'siêw việt quản lý danh sách bàn phím này. trên máy tính, nhấn phím chuyển (mặc định là chạm shift trái một mình) để sang bàn phím tiếp theo; trên màn hình cảm ứng, chạm nút quả địa cầu. tới cuối danh sách thì quay về đầu.',
    en: 'siêw việt manages this list of keyboards. on a computer, press the switch key (by default, tap left shift on its own) to move to the next one; on a touch screen, tap the globe. after the last it wraps to the first.',
    zh: 'siêw việt 管理这个键盘列表。在电脑上按切换键（默认为单独轻点左 shift）切换到下一个键盘；在触屏上轻点地球键。到最后一个后回到第一个。'
  },
  nameFlash: {
    vi: 'sau mỗi lần đổi, phím cách hiện tên bàn phím mới trong giây lát.',
    en: 'after each switch, the space bar names the new keyboard for a moment.',
    zh: '每次切换后，空格键会短暂显示新键盘的名称。'
  },
  pickerLines: {
    vi: 'trên máy tính, nhấn nhanh phím chuyển hai lần: danh sách mọi bàn phím hiện ra thay cho bàn phím ảo, kể cả bàn phím ngoài phạm vi xoay vòng. bàn phím in đậm, gạch chân là bàn phím một lần nhấn phím chuyển tới được.',
    en: 'on a computer, press the switch key twice quickly: a list of every keyboard replaces the on-screen keyboard, including ones outside the switch range. bold, underlined keyboards are the ones a single press reaches.',
    zh: '在电脑上，快速连按两次切换键：所有键盘的列表会取代屏幕键盘，包括切换范围之外的键盘。加粗并带下划线的键盘是按一次切换键就能到达的。'
  },
  pickerKeys: {
    vi: 'nhấn số hoặc chữ bên cạnh bàn phím để chọn nó, hoặc dùng mũi tên lên/xuống rồi enter. esc hoặc thêm một lần nhấn phím chuyển thì đóng danh sách và giữ bàn phím hiện tại.',
    en: 'press the number or letter beside a keyboard to pick it, or use the up/down arrows and enter. esc, or one more press of the switch key, closes the list and keeps the current keyboard.',
    zh: '按键盘旁边的数字或字母即可选择，或用上下方向键再按 enter。按 esc 或再按一次切换键会关闭列表并保留当前键盘。'
  },
  rangeExample: { vi: 'phạm vi {range}', en: 'range {range}', zh: '范围 {range}' },
  shiftLines: {
    vi: 'khi phím chuyển chỉ gồm phím bổ trợ (như shift trái), thời gian này quyết định một lần nhấn là "chạm" hay "giữ". nhả ra trước vạch thì đổi bàn phím; giữ qua vạch, hoặc gõ phím khác trong lúc giữ, thì phím vẫn dùng bình thường (shift viết hoa). phím chuyển có phím thường (như caps lock hay control+space) đổi bàn phím ngay khi nhấn.',
    en: 'when the switch key is only modifiers (like left shift), this time decides whether a press is a tap or a hold. let go before the line and the keyboard switches; hold past it, or press another key while holding, and the key works as usual (shift types capitals). a switch key with another key in it (like caps lock or control+space) switches as soon as it is pressed.',
    zh: '当切换键只由修饰键组成（如左 shift）时，这个时间决定一次按键是“轻点”还是“按住”。在线之前松开就切换键盘；按过这条线，或按住时按下其他键，按键照常工作（shift 输入大写）。包含普通键的切换键（如 caps lock 或 control+space）一按下就切换。'
  },
  shiftTap: { vi: 'chạm: đổi bàn phím', en: 'tap: next keyboard', zh: '轻点：下一个键盘' },
  shiftPress: { vi: 'nhấn: đổi bàn phím ngay', en: 'press: next keyboard at once', zh: '按下：立即切换键盘' },
  switchKeyUnsupported: { vi: '{key} không dùng làm phím chuyển được; đã bỏ qua.', en: '{key} cannot be part of a switch key; it was skipped.', zh: '{key} 不能作为切换键，已忽略。' },
  shiftHold: { vi: 'giữ: dùng bình thường', en: 'hold: works as usual', zh: '按住：照常使用' },
  limit: { vi: 'giới hạn {seconds} giây', en: 'limit {seconds} s', zh: '上限 {seconds} 秒' },

  // Switch range: how many recently used keyboards the switch key and the globe cycle over.
  rangeLines: {
    vi: 'phím chuyển (hoặc nút quả địa cầu trên màn hình cảm ứng) chỉ chuyển giữa từng ấy bàn phím bạn dùng gần đây nhất. bàn phím ít dùng vẫn ở trong danh sách, chỉ không nằm trong vòng xoay. 0 là tất cả bàn phím.',
    en: 'the switch key (or the globe on touch screens) only moves among this many of your most recently used keyboards. the others stay in the list, just outside the loop. 0 means every keyboard.',
    zh: '切换键（触屏上为地球键）只在最近使用的这么多个键盘之间切换。其他键盘仍在列表中，只是不在轮换内。0 表示所有键盘。'
  },
  rangeRecent: { vi: 'gần đây', en: 'recent', zh: '最近' },

  // Keyboard drag selection: hold the globe and drag out of it.
  dragLines: {
    vi: 'trên màn hình cảm ứng, giữ nút quả địa cầu rồi kéo ra khỏi phím: danh sách mọi bàn phím hiện lên. kéo tới bàn phím bạn muốn rồi thả tay. bàn phím in đậm, gạch chân là bàn phím một lần chạm quả địa cầu cũng tới được.',
    en: 'on touch screens, hold the globe and drag out of the key: a list of every keyboard appears. slide to the one you want and let go. bold, underlined keyboards are the ones a globe tap also reaches.',
    zh: '在触屏上，按住地球键并拖出该键：会出现所有键盘的列表。滑到想要的键盘后松开。加粗并带下划线的键盘也可以通过轻点地球键到达。'
  },
  dragStill: {
    vi: 'chạm rồi thả trên quả địa cầu vẫn chuyển sang bàn phím tiếp theo. shift giờ chỉ là shift: chạm để viết hoa chữ tiếp theo, chạm hai lần để khóa chữ hoa.',
    en: 'a plain tap on the globe still moves to the next keyboard. shift is now just shift: tap it to capitalize the next letter, double tap for caps lock.',
    zh: '在地球键上普通轻点仍会切换到下一个键盘。shift 现在只是 shift：轻点让下一个字母大写，连按两次锁定大写。'
  },

  // Settings page.
  keypathLines: {
    vi: 'mỗi nút có một phím tắt, hiện thành chữ mờ trên nút. ẩn đi thì giao diện gọn hơn; phím tắt vẫn hoạt động.',
    en: 'every button has a keyboard shortcut, shown as a faint letter on it. hide them for a cleaner look; the shortcuts keep working.',
    zh: '每个按钮都有一个快捷键，以淡色字母显示在按钮上。隐藏后界面更简洁，快捷键仍然有效。'
  },
  boxLines: {
    vi: 'phóng to hoặc thu nhỏ mọi nút và khoảng cách cùng lúc. mỗi lần bấm nhân cỡ hiện tại, nên bước nào cũng đều tay. mặc định {size} px.',
    en: 'scales every button and gap together. each press multiplies the current size, so every step feels the same. default {size} px.',
    zh: '同时缩放所有按钮和间距。每次按下都按当前大小相乘，所以每一步感觉一样。默认 {size} px。'
  }
} satisfies Record<string, Record<Language, string>>;

export type TutorialKey = keyof typeof copy;

/** Tutorial text in the interface language, with {name} values filled in. */
export function tt(key: TutorialKey, values: Record<string, string> = {}) {
  const entry: Record<Language, string> = copy[key];
  return (entry[ui.language] ?? entry.en).replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? `{${name}}`);
}
