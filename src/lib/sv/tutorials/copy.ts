// Tutorial copy, kept apart from the shared content.json so the tutorials can grow
// without touching the catalog every app reads. Same three languages, same rules:
// lowercase, short sentences, the interface language picks the text.
import { ui, type Language } from '../copy.svelte';

const copy = {
  tutorial: { vi: 'hướng dẫn', en: 'tutorial', zh: '教程', 'zh-Hant': '教程' },
  tutorialFor: { vi: 'hướng dẫn: {name}', en: 'tutorial: {name}', zh: '教程：{name}', 'zh-Hant': '教程：{name}' },
  play: { vi: 'phát', en: 'play', zh: '播放', 'zh-Hant': '播放' },
  pause: { vi: 'dừng', en: 'pause', zh: '暂停', 'zh-Hant': '暫停' },
  restart: { vi: 'từ đầu', en: 'restart', zh: '重新开始', 'zh-Hant': '重新開始' },
  step: { vi: 'bước tiếp', en: 'next step', zh: '下一步', 'zh-Hant': '下一步' },
  loading: { vi: 'đang tải bàn phím…', en: 'loading the keyboard…', zh: '正在加载键盘…', 'zh-Hant': '正在載入鍵盤…' },
  failed: { vi: 'không tải được bản minh họa.', en: 'the demo could not load.', zh: '演示无法加载。', 'zh-Hant': '演示無法載入。' },
  typed: { vi: 'văn bản', en: 'text', zh: '文本', 'zh-Hant': '文本' },

  // Phases of a Vietnamese syllable, as the demo captions them.
  phase0: { vi: 'âm đầu', en: 'initial', zh: '声母', 'zh-Hant': '聲母' },
  phase1: { vi: 'nguyên âm', en: 'vowel', zh: '元音', 'zh-Hant': '母音' },
  phase2: { vi: 'âm cuối', en: 'final', zh: '韵尾', 'zh-Hant': '韻尾' },
  phase3: { vi: 'thanh', en: 'tone', zh: '声调', 'zh-Hant': '聲調' },
  pressSpace: { vi: 'dấu cách', en: 'space', zh: '空格', 'zh-Hant': '空格' },
  pressMark: { vi: 'dấu câu', en: 'punctuation', zh: '标点', 'zh-Hant': '標點' },

  // Per-keyboard typing tutorial.
  typingTitle: { vi: 'cách gõ với {name}', en: 'typing with {name}', zh: '用 {name} 输入', 'zh-Hant': '用 {name} 輸入' },
  typingFlow: {
    vi: 'mỗi âm tiết là bốn lựa chọn: âm đầu → nguyên âm → âm cuối → thanh. sau mỗi lựa chọn, nhãn trên phím đổi sang các lựa chọn tiếp theo. chọn thanh xong, âm tiết được viết ra kèm một dấu cách.',
    en: 'each syllable is four choices: initial → vowel → final → tone. after each choice, the labels on the keys change to the next set of choices. once you pick the tone, the syllable is written with a space after it.',
    zh: '每个音节有四次选择：声母 → 元音 → 韵尾 → 声调。每次选择后，键上的标签会换成下一组选择。选好声调后，音节连同一个空格一起写出。',
    'zh-Hant': '每個音節有四次選擇：聲母 → 母音 → 韻尾 → 聲調。每次選擇後，鍵上的標籤會換成下一組選擇。選好聲調後，音節連同一個空格一起寫出。'
  },
  typingEmpty: {
    vi: '∅ nghĩa là "không có": dùng khi âm tiết không có âm đầu, âm cuối, hoặc mang thanh ngang.',
    en: '∅ means "none": use it when a syllable has no initial, no final, or the level tone.',
    zh: '∅ 表示“没有”：音节没有声母、没有韵尾或是平声时使用。',
    'zh-Hant': '∅ 表示「沒有」：音節沒有聲母、沒有韻尾或是平聲時使用。'
  },
  layoutAscii: {
    vi: 'bố cục ascii+ giữ phím ở đúng chỗ của bàn phím qwerty. nhãn trên phím cho biết phím đó chọn gì lúc này.',
    en: 'the ascii+ layout keeps every key where a qwerty keyboard has it. the label on a key says what it chooses right now.',
    zh: 'ascii+ 布局让每个键都留在 qwerty 键盘上的位置。键上的标签显示它此刻选择什么。',
    'zh-Hant': 'ascii+ 佈局讓每個鍵都留在 qwerty 鍵盤上的位置。鍵上的標籤顯示它此刻選擇什麼。'
  },
  modeSieuviet: {
    vi: 'kiểu nhập siêw việt chọn theo âm: mỗi âm một lựa chọn. "quốc" là c · uô · c; khi viết ra quốc ngữ, dấu cách chọn "quốc" (các phím thanh vẫn viết cuốc, cuộc…).',
    en: 'siêw việt input picks by sound: one choice per sound. "quốc" is c · uô · c; when writing quốc ngữ, space chooses "quốc" (the tone keys still write cuốc, cuộc…).',
    zh: 'siêw việt 输入按读音选择：每个音一次选择。“quốc” 是 c · uô · c；输出 quốc ngữ 时，空格选择 “quốc”（声调键仍写出 cuốc、cuộc…）。',
    'zh-Hant': 'siêw việt 輸入按讀音選擇：每個音一次選擇。「quốc」 是 c · uô · c；輸出 quốc ngữ 時，空格選擇 「quốc」（聲調鍵仍寫出 cuốc、cuộc…）。'
  },
  outputSieuviet: {
    vi: 'cách viết siêw việt viết đúng những âm bạn chọn: c · uô · c · sắc → cuốc, c · wa · ∅ · sắc → cwá, ch · a · w · huyền → chàw.',
    en: 'siêw việt output writes the sounds as you chose them: c · uô · c · sắc → cuốc, c · wa · ∅ · sắc → cwá, ch · a · w · huyền → chàw.',
    zh: 'siêw việt 输出按你选择的读音书写：c · uô · c · sắc → cuốc，c · wa · ∅ · sắc → cwá，ch · a · w · huyền → chàw。',
    'zh-Hant': 'siêw việt 輸出按你選擇的讀音書寫：c · uô · c · sắc → cuốc，c · wa · ∅ · sắc → cwá，ch · a · w · huyền → chàw。'
  },
  outputQuocNgu: {
    vi: 'cách viết quốc ngữ đổi mỗi từ đã xong sang chính tả chuẩn: c · wa · ∅ · sắc → quá, ch · a · w · huyền → chào. riêng "quốc" là ngoại lệ: sau c · uô · c, dấu cách chọn "quốc". phần chưa xong vẫn hiện theo âm.',
    en: 'quốc ngữ output turns each finished word into standard spelling: c · wa · ∅ · sắc → quá, ch · a · w · huyền → chào. "quốc" is the exception: after c · uô · c, space chooses "quốc". unfinished text stays phonetic.',
    zh: 'quốc ngữ 输出把每个完成的词转换为标准拼写：c · wa · ∅ · sắc → quá，ch · a · w · huyền → chào。“quốc” 是例外：在 c · uô · c 之后，空格选择 “quốc”。未完成的部分仍按读音显示。',
    'zh-Hant': 'quốc ngữ 輸出把每個完成的詞轉換為標準拼寫：c · wa · ∅ · sắc → quá，ch · a · w · huyền → chào。「quốc」 是例外：在 c · uô · c 之後，空格選擇 「quốc」。未完成的部分仍按讀音顯示。'
  },
  typingDemoCaption: {
    vi: 'bàn phím này gõ "xin chào việt nam", từng phím một, đúng như khi bạn gõ.',
    en: 'this keyboard typing "xin chào việt nam", one key at a time, exactly as it does for you.',
    zh: '这个键盘逐键输入 “xin chào việt nam”，和你输入时完全一样。',
    'zh-Hant': '這個鍵盤逐鍵輸入 「xin chào việt nam」，和你輸入時完全一樣。'
  },

  // Input layout, input mode and output: two keyboards side by side.
  layoutTitle: { vi: 'bố cục phím', en: 'input layout', zh: '输入布局', 'zh-Hant': '輸入佈局' },
  pinyinStandard: {
    vi: 'pinyin chuẩn dùng bàn phím tiếng anh: gõ đủ mọi chữ của pinyin (zhongguo), dấu nháy tách âm tiết (xi\'an). dấu cách chọn từ đầu tiên, phím số chọn từ khác. chọn từ chỉ cho vài âm tiết đầu thì phần còn lại vẫn chờ để chọn tiếp. return viết ra đúng các chữ đã gõ.',
    en: 'standard pinyin uses the english keyboard: type every letter of the pinyin (zhongguo), with an apostrophe to split syllables (xi\'an). space picks the first word, a number picks another. pick a word for only the first syllables and the rest waits for the next pick. return types the letters as they are.',
    zh: '全拼使用英文键盘：输入拼音的每个字母（zhongguo），用撇号分隔音节（xi\'an）。空格选第一个词，数字键选其他词。只选了前几个音节的词时，其余拼音会留着继续选。回车直接输出所打的字母。',
    'zh-Hant': '全拼使用英文鍵盤：輸入拼音的每個字母（zhongguo），用撇號分隔音節（xi\'an）。空格選第一個詞，數字鍵選其他詞。只選了前幾個音節的詞時，其餘拼音會留著繼續選。回車直接輸出所打的字母。'
  },
  pinyinShuangpin: {
    vi: 'shuangpin (微软双拼) gõ mỗi âm tiết bằng hai phím: một phím cho thanh mẫu, một phím cho vận mẫu (vsgo → zhongguo). nhãn trên phím cho biết phím đó gõ gì lúc này.',
    en: 'shuangpin (microsoft 双拼) types each syllable with two keys: one for the initial, one for the final (vsgo → zhongguo). the label on a key says what it types right now.',
    zh: '双拼（微软双拼）每个音节只按两个键：一个声母键，一个韵母键（vsgo → zhongguo）。键上的标签显示它此刻输入什么。',
    'zh-Hant': '雙拼（微軟雙拼）每個音節只按兩個鍵：一個聲母鍵，一個韻母鍵（vsgo → zhongguo）。鍵上的標籤顯示它此刻輸入什麼。'
  },
  pinyinCompare: {
    vi: 'cùng một từ 中国, hai cách gõ.',
    en: 'the same word, 中国, both ways.',
    zh: '同一个词“中国”，两种输入方式。',
    'zh-Hant': '同一個詞「中國」，兩種輸入方式。'
  },
  arrangementCompare: {
    vi: 'cùng các phím, hai cách xếp. chọn cách nào thì bàn phím của bạn trông như vậy; phím nào vẫn gõ như cũ.',
    en: 'the same keys, two arrangements. the one you pick is how your keyboard looks; every key types the same.',
    zh: '同样的按键，两种排列。你选的排列就是你键盘的样子；每个键的输入都不变。',
    'zh-Hant': '同樣的按鍵，兩種排列。你選的排列就是你鍵盤的樣子；每個鍵的輸入都不變。'
  },
  arrangementLines: {
    vi: 'trên máy tính, bảng phím so le lệch từng hàng như bàn phím thật: hàng a lệch một phần tư phím, hàng z ba phần tư. trên điện thoại, so le là bố cục telex của apple, có quả địa cầu thay cho phím emoji và các trang 123 và #+= của apple.',
    en: 'on a computer, the staggered guide offsets each row like a real keyboard: the a row a quarter key, the z row three quarters. on phones, staggered is apple\'s telex layout, with the globe in place of the emoji key and apple\'s 123 and #+= pages.',
    zh: '在电脑上，错列的键盘提示像真实键盘一样逐行错开：a 行错开四分之一键，z 行四分之三键。在手机上，错列就是 apple 的 telex 布局，用地球键代替表情键，并有 apple 的 123 和 #+= 页。',
    'zh-Hant': '在電腦上，錯列的鍵盤提示像真實鍵盤一樣逐行錯開：a 行錯開四分之一鍵，z 行四分之三鍵。在手機上，錯列就是 apple 的 telex 佈局，用地球鍵代替表情鍵，並有 apple 的 123 和 #+= 頁。'
  },
  modeCompare: {
    vi: 'cùng từ "quốc" với mỗi kiểu nhập.',
    en: 'the word "quốc" with each kind of input.',
    zh: '同一个词 “quốc”，每种输入方式。',
    'zh-Hant': '同一個詞 「quốc」，每種輸入方式。'
  },
  modeTelex: {
    vi: 'telex gõ chữ viết tự do: aa → â, aw → ă, ow → ơ, uw → ư, dd → đ, rồi s f r x j cho dấu, z bỏ dấu. "quốc" là quoocs. vẫn viết ra siêw việt hoặc quốc ngữ.',
    en: 'telex types written letters freely: aa → â, aw → ă, ow → ơ, uw → ư, dd → đ, then s f r x j for tones and z to remove one. "quốc" is quoocs. it still writes siêw việt or quốc ngữ.',
    zh: 'telex 自由输入书写字母：aa → â，aw → ă，ow → ơ，uw → ư，dd → đ，再用 s f r x j 加声调，z 去掉。“quốc” 是 quoocs。仍可输出 siêw việt 或 quốc ngữ。',
    'zh-Hant': 'telex 自由輸入書寫字母：aa → â，aw → ă，ow → ơ，uw → ư，dd → đ，再用 s f r x j 加聲調，z 去掉。「quốc」 是 quoocs。仍可輸出 siêw việt 或 quốc ngữ。'
  },
  modeVni: {
    vi: 'VNI dùng số: 6 → â ê ô, 7 → ơ ư, 8 → ă, 9 → đ, 1–5 là sắc huyền hỏi ngã nặng, 0 bỏ dấu. "quốc" là quo61c. vẫn viết ra siêw việt hoặc quốc ngữ.',
    en: 'VNI uses digits: 6 → â ê ô, 7 → ơ ư, 8 → ă, 9 → đ, 1–5 for sắc huyền hỏi ngã nặng, 0 to remove a tone. "quốc" is quo61c. it still writes siêw việt or quốc ngữ.',
    zh: 'VNI 用数字：6 → â ê ô，7 → ơ ư，8 → ă，9 → đ，1–5 为 sắc huyền hỏi ngã nặng，0 去掉声调。“quốc” 是 quo61c。仍可输出 siêw việt 或 quốc ngữ。',
    'zh-Hant': 'VNI 用數字：6 → â ê ô，7 → ơ ư，8 → ă，9 → đ，1–5 為 sắc huyền hỏi ngã nặng，0 去掉聲調。「quốc」 是 quo61c。仍可輸出 siêw việt 或 quốc ngữ。'
  },
  outputCompare: {
    vi: 'cùng các phím, hai cách viết: siêw việt giữ âm, quốc ngữ đổi sang chính tả chuẩn.',
    en: 'the same keys, two outputs: siêw việt keeps the sounds, quốc ngữ writes standard spelling.',
    zh: '同样的按键，两种输出：siêw việt 保留读音，quốc ngữ 写成标准拼写。',
    'zh-Hant': '同樣的按鍵，兩種輸出：siêw việt 保留讀音，quốc ngữ 寫成標準拼寫。'
  },

  // Adaptive punctuation.
  punctuationLines: {
    vi: 'mỗi âm tiết tự thêm một dấu cách. khi bật, dấu , . ? ! ; : gõ ngay sau đó sẽ thay dấu cách ấy rồi thêm một dấu cách mới, nên dấu câu dính vào từ.',
    en: 'every syllable adds its own space. when this is on, a , . ? ! ; : typed right after takes that space\'s place and adds a new one, so the mark sits against the word.',
    zh: '每个音节都会自动加一个空格。开启后，紧接着输入的 , . ? ! ; : 会取代那个空格，然后再加一个新空格，使标点紧贴在词后。',
    'zh-Hant': '每個音節都會自動加一個空格。開啟後，緊接著輸入的 , . ? ! ; : 會取代那個空格，然後再加一個新空格，使標點緊貼在詞後。'
  },
  punctuationOn: { vi: 'bật', en: 'on', zh: '开', 'zh-Hant': '開' },
  punctuationOff: { vi: 'tắt', en: 'off', zh: '关', 'zh-Hant': '關' },

  // Suggestions.
  suggestionsLines: {
    vi: 'khi bật, phần còn lại của từ hoặc cụm từ hiện phía trên bàn phím. tab hoặc chạm để nhận gợi ý. dấu cách không bao giờ nhận gợi ý, nên bạn không bị đổi chữ ngoài ý muốn.',
    en: 'when on, the rest of a word or phrase shows above the keyboard. tab or a tap accepts it. space never accepts a suggestion, so nothing changes unless you ask.',
    zh: '开启后，键盘上方会显示词或短语的剩余部分。按 tab 或轻点接受建议。空格从不接受建议，所以不会意外改字。',
    'zh-Hant': '開啟後，鍵盤上方會顯示詞或短語的剩餘部分。按 tab 或輕點接受建議。空格從不接受建議，所以不會意外改字。'
  },
  suggestionsPick: {
    vi: 'trên máy tính, phím số 1–9 chọn gợi ý có số đó. bấm - rồi một số để gõ chính số đó ("-2" ra "2"), bấm - hai lần để gõ dấu gạch ngang ("- -" ra "-").',
    en: 'on a computer, 1–9 pick the suggestion with that number. press - then a number to type the number itself ("-2" types "2"), and - twice to type a dash ("- -" types "-").',
    zh: '在电脑上，1–9 选择对应编号的建议。先按 - 再按数字可输入数字本身（"-2" 输入 "2"），按两次 - 输入短横线（"- -" 输入 "-"）。',
    'zh-Hant': '在電腦上，1–9 選擇對應編號的建議。先按 - 再按數字可輸入數字本身（"-2" 輸入 "2"），按兩次 - 輸入短橫線（"- -" 輸入 "-"）。'
  },

  // On-screen keyboard and its space bar.
  guideLines: {
    vi: 'trên máy tính, bảng phím hiện nhãn của từng phím khi bạn gõ. tắt nếu bạn đã thuộc phím; phím vẫn gõ như cũ. trên màn hình cảm ứng, bàn phím luôn hiện.',
    en: 'on a computer, the guide shows each key\'s label while you type. turn it off once you know the keys; they type the same. touch screens always show the keyboard.',
    zh: '在电脑上，输入时键盘提示会显示每个键的标签。熟悉按键后可以关闭，按键照常输入。触屏上键盘总是显示。',
    'zh-Hant': '在電腦上，輸入時鍵盤提示會顯示每個鍵的標籤。熟悉按鍵後可以關閉，按鍵照常輸入。觸控螢幕上鍵盤總是顯示。'
  },
  spaceLines: {
    vi: 'trên bàn phím cảm ứng, giữ dấu cách rồi kéo: sang trái hoặc phải để di chuyển con trỏ từng chữ, lên hoặc xuống để đi từng dòng, kể cả dòng tự xuống. thả ra để gõ tiếp.',
    en: 'on the touch keyboard, hold space and drag: left or right moves the cursor a letter at a time, up or down moves it a line at a time, following wrapped lines. let go to keep typing.',
    zh: '在触屏键盘上，按住空格并拖动：左右拖动按字母移动光标，上下拖动按行移动（包括自动换行）。松开后继续输入。',
    'zh-Hant': '在觸控螢幕鍵盤上，按住空格並拖動：左右拖動按字母移動游標，上下拖動按行移動（包括自動換行）。鬆開後繼續輸入。'
  },
  spaceLabel: { vi: 'dấu cách', en: 'space', zh: '空格', 'zh-Hant': '空格' },

  // Keyboard list and the switch key (a lone left Shift tap by default).
  listLines: {
    vi: 'siêw việt quản lý danh sách bàn phím này. trên máy tính, nhấn phím chuyển (mặc định là chạm shift trái một mình) để sang bàn phím tiếp theo; trên màn hình cảm ứng, chạm nút quả địa cầu. tới cuối danh sách thì quay về đầu.',
    en: 'siêw việt manages this list of keyboards. on a computer, press the switch key (by default, tap left shift on its own) to move to the next one; on a touch screen, tap the globe. after the last it wraps to the first.',
    zh: 'siêw việt 管理这个键盘列表。在电脑上按切换键（默认为单独轻点左 shift）切换到下一个键盘；在触屏上轻点地球键。到最后一个后回到第一个。',
    'zh-Hant': 'siêw việt 管理這個鍵盤列表。在電腦上按切換鍵（預設為單獨輕點左 shift）切換到下一個鍵盤；在觸控螢幕上輕點地球鍵。到最後一個後回到第一個。'
  },
  nameFlash: {
    vi: 'sau mỗi lần đổi, phím cách hiện tên bàn phím mới trong giây lát.',
    en: 'after each switch, the space bar names the new keyboard for a moment.',
    zh: '每次切换后，空格键会短暂显示新键盘的名称。',
    'zh-Hant': '每次切換後，空格鍵會短暫顯示新鍵盤的名稱。'
  },
  pickerLines: {
    vi: 'trên máy tính, nhấn nhanh phím chuyển hai lần: danh sách mọi bàn phím hiện ra thay cho bàn phím ảo, kể cả bàn phím ngoài phạm vi xoay vòng. bàn phím in đậm, gạch chân là bàn phím một lần nhấn phím chuyển tới được.',
    en: 'on a computer, press the switch key twice quickly: a list of every keyboard replaces the on-screen keyboard, including ones outside the switch range. bold, underlined keyboards are the ones a single press reaches.',
    zh: '在电脑上，快速连按两次切换键：所有键盘的列表会取代屏幕键盘，包括切换范围之外的键盘。加粗并带下划线的键盘是按一次切换键就能到达的。',
    'zh-Hant': '在電腦上，快速連按兩次切換鍵：所有鍵盤的列表會取代螢幕鍵盤，包括切換範圍之外的鍵盤。加粗並帶底線的鍵盤是按一次切換鍵就能到達的。'
  },
  pickerKeys: {
    vi: 'nhấn số hoặc chữ bên cạnh bàn phím để chọn nó, hoặc dùng mũi tên lên/xuống rồi enter. esc hoặc thêm một lần nhấn phím chuyển thì đóng danh sách và giữ bàn phím hiện tại.',
    en: 'press the number or letter beside a keyboard to pick it, or use the up/down arrows and enter. esc, or one more press of the switch key, closes the list and keeps the current keyboard.',
    zh: '按键盘旁边的数字或字母即可选择，或用上下方向键再按 enter。按 esc 或再按一次切换键会关闭列表并保留当前键盘。',
    'zh-Hant': '按鍵盤旁邊的數字或字母即可選擇，或用上下方向鍵再按 enter。按 esc 或再按一次切換鍵會關閉列表並保留當前鍵盤。'
  },
  rangeExample: { vi: 'phạm vi {range}', en: 'range {range}', zh: '范围 {range}', 'zh-Hant': '範圍 {range}' },
  shiftLines: {
    vi: 'khi phím chuyển chỉ gồm phím bổ trợ (như shift trái), thời gian này quyết định một lần nhấn là "chạm" hay "giữ". nhả ra trước vạch thì đổi bàn phím; giữ qua vạch, hoặc gõ phím khác trong lúc giữ, thì phím vẫn dùng bình thường (shift viết hoa). phím chuyển có phím thường (như caps lock hay control+space) đổi bàn phím ngay khi nhấn.',
    en: 'when the switch key is only modifiers (like left shift), this time decides whether a press is a tap or a hold. let go before the line and the keyboard switches; hold past it, or press another key while holding, and the key works as usual (shift types capitals). a switch key with another key in it (like caps lock or control+space) switches as soon as it is pressed.',
    zh: '当切换键只由修饰键组成（如左 shift）时，这个时间决定一次按键是“轻点”还是“按住”。在线之前松开就切换键盘；按过这条线，或按住时按下其他键，按键照常工作（shift 输入大写）。包含普通键的切换键（如 caps lock 或 control+space）一按下就切换。',
    'zh-Hant': '當切換鍵只由修飾鍵組成（如左 shift）時，這個時間決定一次按鍵是「輕點」還是「按住」。線上之前鬆開就切換鍵盤；按過這條線，或按住時按下其他鍵，按鍵照常工作（shift 輸入大寫）。包含普通鍵的切換鍵（如 caps lock 或 control+space）一按下就切換。'
  },
  shiftTap: { vi: 'chạm: đổi bàn phím', en: 'tap: next keyboard', zh: '轻点：下一个键盘', 'zh-Hant': '輕點：下一個鍵盤' },
  shiftPress: { vi: 'nhấn: đổi bàn phím ngay', en: 'press: next keyboard at once', zh: '按下：立即切换键盘', 'zh-Hant': '按下：立即切換鍵盤' },
  switchKeyUnsupported: { vi: '{key} không dùng làm phím chuyển được; đã bỏ qua.', en: '{key} cannot be part of a switch key; it was skipped.', zh: '{key} 不能作为切换键，已忽略。', 'zh-Hant': '{key} 不能作為切換鍵，已忽略。' },
  shiftHold: { vi: 'giữ: dùng bình thường', en: 'hold: works as usual', zh: '按住：照常使用', 'zh-Hant': '按住：照常使用' },
  limit: { vi: 'giới hạn {seconds} giây', en: 'limit {seconds} s', zh: '上限 {seconds} 秒', 'zh-Hant': '上限 {seconds} 秒' },

  // Switch range: how many recently used keyboards the switch key and the globe cycle over.
  rangeLines: {
    vi: 'phím chuyển (hoặc nút quả địa cầu trên màn hình cảm ứng) chỉ chuyển giữa từng ấy bàn phím bạn dùng gần đây nhất. bàn phím ít dùng vẫn ở trong danh sách, chỉ không nằm trong vòng xoay. 0 là tất cả bàn phím.',
    en: 'the switch key (or the globe on touch screens) only moves among this many of your most recently used keyboards. the others stay in the list, just outside the loop. 0 means every keyboard.',
    zh: '切换键（触屏上为地球键）只在最近使用的这么多个键盘之间切换。其他键盘仍在列表中，只是不在轮换内。0 表示所有键盘。',
    'zh-Hant': '切換鍵（觸控螢幕上為地球鍵）只在最近使用的這麼多個鍵盤之間切換。其他鍵盤仍在列表中，只是不在輪換內。0 表示所有鍵盤。'
  },
  rangeRecent: { vi: 'gần đây', en: 'recent', zh: '最近', 'zh-Hant': '最近' },

  // Keyboard drag selection: hold the globe and drag out of it.
  dragLines: {
    vi: 'trên màn hình cảm ứng, giữ nút quả địa cầu rồi kéo ra khỏi phím: danh sách mọi bàn phím hiện lên. kéo tới bàn phím bạn muốn rồi thả tay. bàn phím in đậm, gạch chân là bàn phím một lần chạm quả địa cầu cũng tới được.',
    en: 'on touch screens, hold the globe and drag out of the key: a list of every keyboard appears. slide to the one you want and let go. bold, underlined keyboards are the ones a globe tap also reaches.',
    zh: '在触屏上，按住地球键并拖出该键：会出现所有键盘的列表。滑到想要的键盘后松开。加粗并带下划线的键盘也可以通过轻点地球键到达。',
    'zh-Hant': '在觸控螢幕上，按住地球鍵並拖出該鍵：會出現所有鍵盤的列表。滑到想要的鍵盤後鬆開。加粗並帶底線的鍵盤也可以通過輕點地球鍵到達。'
  },
  dragStill: {
    vi: 'chạm rồi thả trên quả địa cầu vẫn chuyển sang bàn phím tiếp theo. shift giờ chỉ là shift: chạm để viết hoa chữ tiếp theo, chạm hai lần để khóa chữ hoa.',
    en: 'a plain tap on the globe still moves to the next keyboard. shift is now just shift: tap it to capitalize the next letter, double tap for caps lock.',
    zh: '在地球键上普通轻点仍会切换到下一个键盘。shift 现在只是 shift：轻点让下一个字母大写，连按两次锁定大写。',
    'zh-Hant': '在地球鍵上普通輕點仍會切換到下一個鍵盤。shift 現在只是 shift：輕點讓下一個字母大寫，連按兩次鎖定大寫。'
  },

  // Settings page.
  keypathLines: {
    vi: 'mỗi nút có một phím tắt, hiện thành chữ mờ trên nút. ẩn đi thì giao diện gọn hơn; phím tắt vẫn hoạt động.',
    en: 'every button has a keyboard shortcut, shown as a faint letter on it. hide them for a cleaner look; the shortcuts keep working.',
    zh: '每个按钮都有一个快捷键，以淡色字母显示在按钮上。隐藏后界面更简洁，快捷键仍然有效。',
    'zh-Hant': '每個按鈕都有一個快捷鍵，以淡色字母顯示在按鈕上。隱藏後介面更簡潔，快捷鍵仍然有效。'
  },
  boxLines: {
    vi: 'phóng to hoặc thu nhỏ mọi nút và khoảng cách cùng lúc. mỗi lần bấm nhân cỡ hiện tại, nên bước nào cũng đều tay. mặc định {size} px.',
    en: 'scales every button and gap together. each press multiplies the current size, so every step feels the same. default {size} px.',
    zh: '同时缩放所有按钮和间距。每次按下都按当前大小相乘，所以每一步感觉一样。默认 {size} px。',
    'zh-Hant': '同時縮放所有按鈕和間距。每次按下都按當前大小相乘，所以每一步感覺一樣。預設 {size} px。'
  }
} satisfies Record<string, Record<Language, string>>;

export type TutorialKey = keyof typeof copy;

/** Tutorial text in the interface language, with {name} values filled in. */
export function tt(key: TutorialKey, values: Record<string, string> = {}) {
  const entry: Record<Language, string> = copy[key];
  return (entry[ui.language] ?? entry.en).replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? `{${name}}`);
}
