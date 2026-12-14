// Every tutorial of the intro page, as data: GuidePage draws one guide, IntroPage searches them all.
//
// siêw việt spellings are never typed here. In any language, ⟪của⟫ is replaced by that quốc ngữ word
// converted to siêw việt; `samples`, `exercise` and `rule` hold quốc ngữ only. In `vi`, ⟦của⟧ keeps a
// word in quốc ngữ when the page itself is shown in siêw việt. Traditional Chinese comes from
// zh-hant.json (scripts/traditional.py), by OpenCC.
import type { Text } from '../copy.svelte';
import { copy as tutorial } from '../tutorials/copy';

export type Tag = 'spelling' | 'typing' | 'phone' | 'computer' | 'chinese';
export type DemoName = 'meanings' | 'combinations' | 'greeting' | 'rounds' | 'changes' | 'space' | 'glide' | 'globe' | 'arrangements'
  | 'ortholinearBoard' | 'shuangpin' | 'shuangpinKeys' | 'telex' | 'vni' | 'list' | 'tap' | 'picker' | 'range' | 'suggestions' | 'punctuation';

export interface Section {
  id: string;
  title: Text;
  lines?: Text[];
  /** Quốc ngữ spellings and the one siêw việt letter (or pair) that replaces them. */
  rule?: { from: string[]; to: string };
  /** Quốc ngữ words shown beside their siêw việt spelling. */
  samples?: string[];
  /** Quốc ngữ words to type in siêw việt. */
  exercise?: string[];
  /** Type the exercise on the phone keyboard, drawn on any device. */
  phone?: boolean;
  demo?: DemoName;
  link?: { to: string; label: Text };
  /** More words that should find this section. */
  words?: string;
}
export interface Guide { id: string; title: Text; summary: Text; tags: Tag[]; sections: Section[] }

/** The three things called siêw việt. */
export const meanings: { title: Text; text: Text }[] = [
  {
    title: { vi: 'ứng dụng', en: 'the app', zh: '应用' },
    text: {
      vi: 'một ứng dụng bàn phím đa ngôn ngữ, trọng tâm là tiếng việt. bạn tạo nhiều bàn phím (việt, anh, trung), mỗi bàn phím có bố cục, kiểu nhập và cách viết riêng, rồi chuyển qua lại bằng một phím.',
      en: 'a keyboard app for several languages, with a focus on vietnamese. you keep a list of keyboards (vietnamese, english, chinese), each with its own layout, input method and output, and move between them with one key.',
      zh: '一个多语言键盘应用，以越南语为重点。你可以建立多个键盘（越南语、英语、中文），每个键盘有自己的布局、输入法和输出，用一个键就能切换。'
    }
  },
  {
    title: { vi: 'kiểu nhập', en: 'the input method', zh: '输入法' },
    text: {
      vi: 'cách gõ theo âm thay vì theo chữ. mỗi âm tiết là bốn lựa chọn: âm đầu, nguyên âm, âm cuối, thanh. kết quả có thể viết ra siêw việt hoặc quốc ngữ, tùy bạn.',
      en: 'a way to type sounds instead of letters. every syllable is four choices: initial, vowel, final, tone. it can write either siêw việt or quốc ngữ, as you prefer.',
      zh: '按读音而不是按字母输入。每个音节有四次选择：声母、元音、韵尾、声调。输出可以是 siêw việt，也可以是 quốc ngữ，由你决定。'
    }
  },
  {
    title: { vi: 'cách viết', en: 'the orthography', zh: '正字法' },
    text: {
      vi: 'một chính tả thuần ngữ âm cho tiếng việt: mỗi âm chỉ có một cách viết, không có ngoại lệ. ⟦của⟧ thành ⟪của⟫, ⟦phở⟧ thành ⟪phở⟫. bạn có thể viết nó bằng tay, bằng telex, hay bằng kiểu nhập siêw việt.',
      en: 'a purely phonetic spelling of vietnamese: each sound is written one way, with no exceptions. của becomes ⟪của⟫ and phở becomes ⟪phở⟫. you can write it by hand, with telex, or with the siêw việt input method.',
      zh: '越南语的纯表音写法：每个音只有一种写法，没有例外。của 写成 ⟪của⟫，phở 写成 ⟪phở⟫。你可以手写，可以用 telex，也可以用 siêw việt 输入法。'
    }
  }
];

const viet: Guide = {
  id: 'viet',
  title: { vi: 'hướng dẫn siêw việt', en: 'the siêw việt guide', zh: 'siêw việt 指南' },
  summary: {
    vi: 'cách gõ theo âm và cách viết siêw việt, từng thay đổi một, có bài tập. in được thành sách.',
    en: 'typing by sound and the siêw việt spelling, one change at a time, with exercises. prints as a guide book.',
    zh: '按读音输入和 siêw việt 写法，逐条讲解并配有练习。可以打印成小册子。'
  },
  tags: ['typing', 'spelling', 'phone', 'computer'],
  sections: [
    {
      id: 'what',
      title: { vi: 'siêw việt là gì', en: 'what is siêw việt', zh: '什么是 siêw việt' },
      lines: [{
        vi: 'siêw việt là tên của ba thứ: một ứng dụng, một kiểu nhập và một cách viết. chúng đi cùng nhau, nhưng bạn có thể dùng riêng từng thứ.',
        en: 'siêw việt is the name of three things: an app, an input method and an orthography. they work together, but you can use each one alone.',
        zh: 'siêw việt 是三样东西的名字：一个应用、一种输入法和一套正字法。它们可以配合使用，也可以单独使用。'
      }],
      demo: 'meanings',
      words: 'overview introduction giới thiệu tổng quan app input method orthography 介绍'
    },
    {
      id: 'combinations',
      title: { vi: 'kiểu nhập và cách viết là hai lựa chọn riêng', en: 'input and spelling are separate choices', zh: '输入法和写法是两个独立的选择' },
      lines: [{
        vi: 'trong ứng dụng, mỗi bàn phím chọn kiểu nhập và cách viết riêng. cùng một từ, bốn cách kết hợp:',
        en: 'in the app, each keyboard picks an input method and an output separately. the same word in all four combinations:',
        zh: '在应用里，每个键盘分别选择输入法和输出。同一个词的四种组合：'
      }],
      demo: 'combinations',
      words: 'telex vni quốc ngữ output'
    },
    {
      id: 'typing',
      title: { vi: 'gõ theo âm: bốn lựa chọn', en: 'typing by sound: four choices', zh: '按读音输入：四次选择' },
      lines: [tutorial.typingFlow, tutorial.typingEmpty],
      demo: 'greeting',
      words: 'input method keyboard how to type gõ phím'
    },
    {
      id: 'keys',
      title: { vi: 'các phím trong bốn lượt', en: 'the keys in all four rounds', zh: '四轮选择的按键' },
      lines: [{
        vi: 'phím không đổi chỗ, chỉ nhãn đổi theo lượt. hầu hết âm nằm đúng ở chữ cái của nó. từ mẫu ở đây là ⟦của⟧: c, uô, ∅, hỏi.',
        en: 'the keys stay put and only their labels change. most sounds sit on their own letter. the sample word here is của: c, uô, ∅, hỏi.',
        zh: '按键位置不变，只有标签随轮次变化。大多数音就在自己的字母键上。这里的例词是 của：c、uô、∅、hỏi。'
      }],
      demo: 'rounds',
      exercise: ['ma', 'xin', 'tôi', 'bạn', 'tiếng'],
      words: 'key map layout chart bảng phím 键位'
    },
    {
      id: 'orthography',
      title: { vi: 'cách viết: mỗi âm một chữ', en: 'the spelling: one sound, one letter', zh: '写法：一音一字母' },
      lines: [{
        vi: 'quốc ngữ viết một âm bằng nhiều cách và một chữ cho nhiều âm. siêw việt giữ bảng chữ cái và dấu thanh quen thuộc, chỉ bỏ những chỗ trùng đó. những âm không có trong bảng dưới đây viết như cũ.',
        en: 'quốc ngữ spells one sound several ways and uses one letter for several sounds. siêw việt keeps the familiar alphabet and tone marks and removes only those overlaps. sounds not listed below are written as before.',
        zh: 'quốc ngữ 用几种写法表示同一个音，又用一个字母表示几个音。siêw việt 保留熟悉的字母和声调符号，只去掉这些重复。下表没有列出的音写法不变。'
      }, {
        vi: 'đổi qua lại giữa hai cách viết là theo quy tắc, không phải tra từ điển. thử với bất kỳ đoạn văn nào trong bộ chuyển đổi.',
        en: 'going between the two spellings follows rules, not a dictionary. try any text in the converter.',
        zh: '两种写法之间的转换按规则进行，不查词典。可以在转换器里试任何文字。'
      }],
      demo: 'changes',
      link: { to: 'intro.viet.converter', label: { vi: 'mở bộ chuyển đổi', en: 'open the converter', zh: '打开转换器' } },
      words: 'orthography spelling chính tả overview table bảng 正字法'
    },
    {
      id: 'c',
      title: { vi: 'c, k, q thành c', en: 'c, k and q become c', zh: 'c、k、q 合并为 c' },
      rule: { from: ['c', 'k', 'q'], to: 'c' },
      lines: [{
        vi: 'ba chữ này ghi cùng một âm /k/. quốc ngữ viết k trước e, ê, i, viết q trước âm đệm, và viết c ở những chỗ còn lại. siêw việt luôn viết c.',
        en: 'these three letters all write the same sound, /k/. quốc ngữ uses k before e, ê and i, q before a /w/ glide, and c everywhere else. siêw việt always writes c.',
        zh: '这三个字母都表示同一个音 /k/。quốc ngữ 在 e、ê、i 前写 k，在介音 /w/ 前写 q，其他地方写 c。siêw việt 一律写 c。'
      }, {
        vi: 'ngoại lệ là ⟦quốc⟧. trong hầu hết từ, u sau q là âm đệm (⟦quá⟧ là c + wa), nhưng trong ⟦quốc⟧, u thuộc về nguyên âm uô. vì vậy ⟦quốc⟧ (đất nước) và ⟦cuốc⟧ (cái ⟦cuốc⟧) phát âm giống nhau, và siêw việt viết cả hai là ⟪quốc⟫.',
        en: 'the exception is quốc. in most words the u after q is a glide (quá is c + wa), but in quốc the u belongs to the vowel uô. so quốc (country) and cuốc (hoe) sound the same, and siêw việt writes both ⟪quốc⟫.',
        zh: '例外是 quốc。多数词里 q 后面的 u 是介音（quá 是 c + wa），但在 quốc 里 u 属于元音 uô。所以 quốc（国）和 cuốc（锄头）读音相同，siêw việt 都写作 ⟪quốc⟫。'
      }],
      samples: ['cá', 'kẻ', 'kim', 'quá', 'quê', 'quốc'],
      exercise: ['cá', 'kể', 'kính', 'quà', 'quên', 'quốc'],
      words: 'k q qu quoc cuoc'
    },
    {
      id: 'f',
      title: { vi: 'ph thành f', en: 'ph becomes f', zh: 'ph 写成 f' },
      rule: { from: ['ph'], to: 'f' },
      lines: [{
        vi: 'ph là một âm duy nhất, /f/, nên chỉ cần một chữ.',
        en: 'ph is a single sound, /f/, so it needs a single letter.',
        zh: 'ph 是一个音 /f/，所以只需要一个字母。'
      }],
      samples: ['phở', 'phím', 'phố', 'phương'],
      exercise: ['phở', 'phải', 'phòng', 'phút', 'phương'],
      words: 'ph f'
    },
    {
      id: 'z',
      title: { vi: '⟦gi⟧ thành z', en: 'gi becomes z', zh: 'gi 写成 z' },
      rule: { from: ['gi', 'g (⟦gì⟧)'], to: 'z' },
      lines: [{
        vi: 'trong quốc ngữ, chữ i của ⟦gi⟧ có lúc chỉ là một phần của phụ âm (⟦giờ⟧), có lúc lại kiêm luôn nguyên âm (⟦gì⟧, ⟦giếng⟧). viết z thì nguyên âm luôn hiện đủ: ⟪gì⟫, ⟪giếng⟫.',
        en: 'in quốc ngữ, the i of gi is sometimes only part of the consonant (giờ) and sometimes the vowel as well (gì, giếng). with z the vowel is always written in full: ⟪gì⟫, ⟪giếng⟫.',
        zh: '在 quốc ngữ 里，gi 的 i 有时只是辅音的一部分（giờ），有时又兼作元音（gì、giếng）。写成 z 后，元音总是完整写出：⟪gì⟫、⟪giếng⟫。'
      }, {
        vi: 'd vẫn là d và đ vẫn là đ. ở nhiều vùng, d và ⟦gi⟧ đọc giống nhau, nhưng siêw việt vẫn tách hai chữ để không mất phân biệt nào khi đổi về quốc ngữ.',
        en: 'd stays d and đ stays đ. many accents pronounce d and gi alike, but siêw việt keeps them as two letters so nothing is lost on the way back to quốc ngữ.',
        zh: 'd 仍写 d，đ 仍写 đ。很多口音里 d 和 gi 读音相同，但 siêw việt 仍用两个字母区分，这样转换回 quốc ngữ 时不会丢失信息。'
      }],
      samples: ['giờ', 'gì', 'giếng', 'gia', 'da'],
      exercise: ['giờ', 'gì', 'giúp', 'giống', 'giết'],
      words: 'gi d z'
    },
    {
      id: 'g',
      title: { vi: 'gh, ngh thành g, ng', en: 'gh and ngh become g and ng', zh: 'gh、ngh 写成 g、ng' },
      rule: { from: ['gh', 'ngh'], to: 'g, ng' },
      lines: [{
        vi: 'chữ h trong gh và ngh không có âm. quốc ngữ chỉ thêm nó trước e, ê, i. siêw việt bỏ h: ⟪ghế⟫, ⟪nghe⟫.',
        en: 'the h in gh and ngh is silent. quốc ngữ adds it only before e, ê and i. siêw việt drops it: ⟪ghế⟫, ⟪nghe⟫.',
        zh: 'gh 和 ngh 里的 h 不发音，quốc ngữ 只在 e、ê、i 前加它。siêw việt 去掉 h：⟪ghế⟫、⟪nghe⟫。'
      }, {
        vi: '⟦ghi⟧ và ⟦gì⟧ vẫn khác nhau: ⟪ghi⟫ và ⟪gì⟫.',
        en: 'ghi and gì still differ: ⟪ghi⟫ and ⟪gì⟫.',
        zh: 'ghi 和 gì 仍然不同：⟪ghi⟫ 和 ⟪gì⟫。'
      }],
      samples: ['ghế', 'ghi', 'nghe', 'nghỉ', 'nghiêng'],
      exercise: ['ghế', 'ghét', 'nghe', 'nghề', 'nghỉ'],
      words: 'gh ngh g ng silent h'
    },
    {
      id: 'w',
      title: { vi: 'âm đệm o, u thành w', en: 'the o or u glide becomes w', zh: '介音 o、u 写成 w' },
      rule: { from: ['o (⟦hoa⟧)', 'u (⟦huệ⟧)'], to: 'w' },
      lines: [{
        vi: 'âm lướt /w/ trước nguyên âm được viết là o trước a, ă, e và là u ở những chỗ khác. siêw việt luôn viết w, nên nhìn là biết đâu là nguyên âm chính.',
        en: 'the short /w/ before a vowel is written o before a, ă and e, and u elsewhere. siêw việt always writes w, so you can see at once which letter is the main vowel.',
        zh: '元音前的短音 /w/ 在 a、ă、e 前写 o，其他地方写 u。siêw việt 一律写 w，一眼就能看出哪个字母是主要元音。'
      }, {
        vi: 'so sánh ⟦thuý⟧ (⟪thuý⟫, âm đệm + i) với ⟦thúi⟧ (⟪thúi⟫, u + i).',
        en: 'compare thuý (⟪thuý⟫, glide + i) with thúi (⟪thúi⟫, u + i).',
        zh: '比较 thuý（⟪thuý⟫，介音 + i）和 thúi（⟪thúi⟫，u + i）。'
      }],
      samples: ['hoa', 'khoẻ', 'huệ', 'tuần', 'thuỷ', 'suy'],
      exercise: ['hoa', 'khoẻ', 'xuân', 'tuần', 'suy', 'hoặc'],
      words: 'glide onglide âm đệm oa oe uy uê uâ'
    },
    {
      id: 'final-w',
      title: { vi: 'âm cuối o, u thành w', en: 'final o and u become w', zh: '韵尾 o、u 写成 w' },
      rule: { from: ['o (⟦chào⟧)', 'u (⟦cầu⟧)'], to: 'w' },
      lines: [{
        vi: 'cùng âm /w/ ấy ở cuối âm tiết cũng viết là w: ⟦chào⟧ thành ⟪chào⟫, ⟦kêu⟧ thành ⟪kêu⟫. tên siêw việt cũng từ đó: ⟦siêu⟧ thành ⟪siêu⟫.',
        en: 'the same /w/ at the end of a syllable is also w: chào becomes ⟪chào⟫, kêu becomes ⟪kêu⟫. that is where the name comes from: siêu becomes ⟪siêu⟫.',
        zh: '音节末尾同样的 /w/ 也写 w：chào 写成 ⟪chào⟫，kêu 写成 ⟪kêu⟫。siêw việt 这个名字就是这么来的：siêu 写成 ⟪siêu⟫。'
      }],
      samples: ['chào', 'bèo', 'cầu', 'kêu', 'chịu', 'cứu'],
      exercise: ['chào', 'kẹo', 'nếu', 'dầu', 'chịu', 'hưu'],
      words: 'offglide ao eo âu êu iu ưu iêu ươu'
    },
    {
      id: 'au',
      title: { vi: '⟦au⟧ thành ăw', en: 'au becomes ăw', zh: 'au 写成 ăw' },
      rule: { from: ['au'], to: 'ăw' },
      lines: [{
        vi: '⟦sao⟧ và ⟦sau⟧ khác nhau ở nguyên âm, không phải ở âm cuối: ⟦sao⟧ có a dài, ⟦sau⟧ có ă ngắn. quốc ngữ giấu điều đó bằng cách đổi o thành u. siêw việt viết đúng nguyên âm: ⟪sao⟫ và ⟪sau⟫.',
        en: 'sao and sau differ in the vowel, not in the ending: sao has long a, sau has short ă. quốc ngữ hides this by switching o and u. siêw việt writes the real vowel: ⟪sao⟫ and ⟪sau⟫.',
        zh: 'sao 和 sau 的区别在元音，不在韵尾：sao 是长音 a，sau 是短音 ă。quốc ngữ 靠换用 o 和 u 来区分，掩盖了这一点。siêw việt 写出真正的元音：⟪sao⟫ 和 ⟪sau⟫。'
      }],
      samples: ['sao', 'sau', 'cao', 'cau', 'màu'],
      exercise: ['sau', 'sao', 'đau', 'màu', 'tàu', 'báo'],
      words: 'au ao short long ă'
    },
    {
      id: 'ay',
      title: { vi: '⟦ay⟧ thành ăi', en: 'ay becomes ăi', zh: 'ay 写成 ăi' },
      rule: { from: ['ay'], to: 'ăi' },
      lines: [{
        vi: 'cũng như trên: ⟦tai⟧ có a dài, ⟦tay⟧ có ă ngắn, và cả hai kết thúc bằng cùng một âm /j/. siêw việt viết âm đó là i: ⟪tai⟫ và ⟪tay⟫.',
        en: 'the same thing again: tai has long a, tay has short ă, and both end in the same /j/ sound. siêw việt writes that ending i: ⟪tai⟫ and ⟪tay⟫.',
        zh: '道理相同：tai 是长音 a，tay 是短音 ă，两者都以同一个音 /j/ 结尾。siêw việt 把这个韵尾写成 i：⟪tai⟫ 和 ⟪tay⟫。'
      }],
      samples: ['tai', 'tay', 'mai', 'may', 'quay'],
      exercise: ['tay', 'tai', 'ngày', 'này', 'hay', 'xoay'],
      words: 'ay ai short long ă oay'
    },
    {
      id: 'i',
      title: { vi: '⟦y⟧ thành i', en: 'y becomes i', zh: 'y 写成 i' },
      rule: { from: ['y', 'i'], to: 'i' },
      lines: [{
        vi: '⟦y⟧ và i là cùng một âm. người viết vẫn phân vân giữa ⟦lý⟧ và ⟦lí⟧, ⟦kỹ⟧ và ⟦kĩ⟧; siêw việt chỉ có ⟪lý⟫ và ⟪kỹ⟫. ⟦ây⟧ cũng thành âi.',
        en: 'y and i are the same sound. writers still hesitate between lý and lí, kỹ and kĩ; siêw việt has only ⟪lý⟫ and ⟪kỹ⟫. ây becomes âi too.',
        zh: 'y 和 i 是同一个音。人们至今仍在 lý 和 lí、kỹ 和 kĩ 之间犹豫；siêw việt 只有 ⟪lý⟫ 和 ⟪kỹ⟫。ây 也写成 âi。'
      }],
      samples: ['ý', 'lý', 'kỹ', 'mỹ', 'đây', 'quý'],
      exercise: ['ý', 'kỳ', 'mỹ', 'đây', 'thấy', 'quý'],
      words: 'y i ây uy'
    },
    {
      id: 'ie',
      title: { vi: '⟦ia⟧, ⟦ya⟧, yê thành iê', en: 'ia, ya and yê become iê', zh: 'ia、ya、yê 合并为 iê' },
      rule: { from: ['ia', 'ya', 'iê', 'yê'], to: 'iê' },
      lines: [{
        vi: 'đây là một nguyên âm đôi với bốn cách viết, tùy có âm cuối hay không và chữ nào đứng trước. siêw việt luôn viết iê: ⟦mía⟧ thành ⟪mía⟫, ⟦yêu⟧ thành ⟪yêu⟫, ⟦khuya⟧ thành ⟪khuya⟫.',
        en: 'this is one diphthong with four spellings, chosen by whether a final follows and what comes before. siêw việt always writes iê: mía becomes ⟪mía⟫, yêu becomes ⟪yêu⟫, khuya becomes ⟪khuya⟫.',
        zh: '这是同一个双元音的四种写法，取决于有没有韵尾和前面是什么字母。siêw việt 一律写 iê：mía 写成 ⟪mía⟫，yêu 写成 ⟪yêu⟫，khuya 写成 ⟪khuya⟫。'
      }],
      samples: ['mía', 'tiếng', 'yêu', 'chuyện', 'khuya'],
      exercise: ['bia', 'kia', 'yêu', 'nghĩa', 'truyện', 'tuyết'],
      words: 'ia ya iê yê diphthong nguyên âm đôi'
    },
    {
      id: 'uo',
      title: { vi: '⟦ua⟧, uô thành uô', en: 'ua and uô become uô', zh: 'ua、uô 合并为 uô' },
      rule: { from: ['ua', 'uô'], to: 'uô' },
      lines: [{
        vi: 'quốc ngữ viết ⟦ua⟧ khi không có âm cuối và uô khi có. âm là một, nên siêw việt luôn viết uô: ⟦mua⟧ thành ⟪mua⟫, cùng nguyên âm với ⟪muốn⟫.',
        en: 'quốc ngữ writes ua with no final and uô before one. the sound is the same, so siêw việt always writes uô: mua becomes ⟪mua⟫, with the same vowel as ⟪muốn⟫.',
        zh: 'quốc ngữ 在没有韵尾时写 ua，有韵尾时写 uô。音是同一个，所以 siêw việt 一律写 uô：mua 写成 ⟪mua⟫，和 ⟪muốn⟫ 元音相同。'
      }, {
        vi: 'đừng nhầm với ⟦ua⟧ sau q: ⟦qua⟧ là c + w + a, viết ⟪qua⟫.',
        en: 'do not confuse it with ua after q: qua is c + w + a, written ⟪qua⟫.',
        zh: '不要和 q 后面的 ua 混淆：qua 是 c + w + a，写作 ⟪qua⟫。'
      }],
      samples: ['mua', 'muốn', 'của', 'cuối', 'qua'],
      exercise: ['mua', 'của', 'vua', 'muốn', 'cuộc', 'qua'],
      words: 'ua uô diphthong nguyên âm đôi'
    },
    {
      id: 'uow',
      title: { vi: '⟦ưa⟧, ươ thành ươ', en: 'ưa and ươ become ươ', zh: 'ưa、ươ 合并为 ươ' },
      rule: { from: ['ưa', 'ươ'], to: 'ươ' },
      lines: [{
        vi: 'cùng quy tắc cho nguyên âm đôi thứ ba: ⟦mưa⟧ thành ⟪mưa⟫, cùng nguyên âm với ⟪mượn⟫.',
        en: 'the same rule for the third diphthong: mưa becomes ⟪mưa⟫, with the same vowel as ⟪mượn⟫.',
        zh: '第三个双元音也是同样的规则：mưa 写成 ⟪mưa⟫，和 ⟪mượn⟫ 元音相同。'
      }],
      samples: ['mưa', 'mượn', 'giữa', 'được', 'người'],
      exercise: ['mưa', 'chưa', 'giữa', 'nước', 'người'],
      words: 'ưa ươ diphthong nguyên âm đôi'
    },
    {
      id: 'tone',
      title: { vi: 'dấu thanh ở nguyên âm chính', en: 'the tone mark sits on the main vowel', zh: '声调标在主要元音上' },
      lines: [{
        vi: 'sáu thanh và năm dấu giữ nguyên. dấu luôn đặt ở nguyên âm chính, không bao giờ ở âm đệm hay âm cuối, nên không còn chuyện ⟦hòa⟧ hay ⟦hoà⟧: chỉ có ⟪hoà⟫.',
        en: 'the six tones and five marks stay. the mark always goes on the main vowel, never on a glide, so there is no more choosing between hòa and hoà: there is only ⟪hoà⟫.',
        zh: '六个声调和五个符号不变。符号总是标在主要元音上，不标在介音或韵尾上，所以不用再选 hòa 还是 hoà：只有 ⟪hoà⟫。'
      }, {
        vi: 'với iê, uô và ươ, dấu nằm ở chữ thứ hai: ⟪mía⟫, ⟪của⟫, ⟪giữa⟫.',
        en: 'in iê, uô and ươ the mark goes on the second letter: ⟪mía⟫, ⟪của⟫, ⟪giữa⟫.',
        zh: '在 iê、uô、ươ 里，符号标在第二个字母上：⟪mía⟫、⟪của⟫、⟪giữa⟫。'
      }],
      samples: ['hoà', 'thuỷ', 'mía', 'của', 'lửa'],
      exercise: ['hoà', 'thuỷ', 'bìa', 'mùa', 'nửa'],
      words: 'sắc huyền hỏi ngã nặng dấu tone mark placement 声调'
    },
    {
      id: 'same',
      title: { vi: 'những gì không đổi', en: 'what does not change', zh: '不变的部分' },
      lines: [{
        vi: 'âm đầu b, ch, d, đ, h, kh, l, m, n, nh, r, s, t, th, tr, v, x; âm cuối c, ch, m, n, ng, nh, p, t; và các nguyên âm a, ă, â, e, ê, o, oo, ô, ơ, u, ư đều viết như cũ. nhiều từ không đổi chút nào.',
        en: 'the initials b, ch, d, đ, h, kh, l, m, n, nh, r, s, t, th, tr, v, x; the finals c, ch, m, n, ng, nh, p, t; and the vowels a, ă, â, e, ê, o, oo, ô, ơ, u, ư are written as before. many words do not change at all.',
        zh: '声母 b、ch、d、đ、h、kh、l、m、n、nh、r、s、t、th、tr、v、x，韵尾 c、ch、m、n、ng、nh、p、t，以及元音 a、ă、â、e、ê、o、oo、ô、ơ、u、ư 写法不变。很多词完全不变。'
      }],
      samples: ['trăng', 'sông', 'xanh', 'sách', 'thương', 'đường'],
      words: 'unchanged same letters'
    },
    {
      id: 'back',
      title: { vi: 'đổi về quốc ngữ', en: 'going back to quốc ngữ', zh: '转换回 quốc ngữ' },
      lines: [{
        vi: 'các quy tắc chạy được theo chiều ngược lại. chỉ có ba chỗ mà quốc ngữ phân biệt nhưng âm thì không, nên khi đổi về, bộ chuyển đổi luôn chọn một cách:',
        en: 'the rules run backwards too. in only three places does quốc ngữ make a distinction the sound does not, so on the way back the converter always picks one:',
        zh: '这些规则也可以反向使用。只有三处是 quốc ngữ 有区分而读音没有区分的，所以转换回去时转换器总是固定选一种：'
      }, {
        vi: '1. ⟪quốc⟫ thành ⟦quốc⟧, không phải ⟦cuốc⟧. 2. sau phụ âm, i viết là i: ⟪lý⟫ thành ⟦lí⟧. 3. dấu thanh theo kiểu mới: ⟪hoà⟫ thành ⟦hoà⟧.',
        en: '1. ⟪quốc⟫ becomes quốc, not cuốc. 2. after a consonant, i is written i: ⟪lý⟫ becomes lí. 3. tone marks use the newer placement: ⟪hoà⟫ becomes hoà.',
        zh: '1. ⟪quốc⟫ 转为 quốc，而不是 cuốc。2. 辅音后的 i 写作 i：⟪lý⟫ 转为 lí。3. 声调符号用新式位置：⟪hoà⟫ 转为 hoà。'
      }],
      link: { to: 'intro.viet.converter', label: { vi: 'mở bộ chuyển đổi', en: 'open the converter', zh: '打开转换器' } },
      words: 'converter reverse ambiguous chuyển đổi 转换'
    },
    {
      id: 'practice',
      title: { vi: 'luyện tập', en: 'practice', zh: '综合练习' },
      lines: [{
        vi: 'gõ cả cụm từ. mỗi cụm dùng vài thay đổi cùng lúc.',
        en: 'type whole phrases. each one uses several changes at once.',
        zh: '输入整个短语。每个短语同时用到几处变化。'
      }],
      exercise: ['xin chào', 'cảm ơn bạn', 'suy nghĩ', 'bàn phím của tôi', 'quê hương', 'hôm nay trời mưa', 'chúc ngủ ngon'],
      words: 'exercise bài tập phrases sentences 练习'
    }
  ]
};

const mobile: Guide = {
  id: 'mobile',
  title: { vi: 'bàn phím điện thoại', en: 'the phone keyboard', zh: '手机键盘' },
  summary: {
    vi: 'giữ dấu cách để di chuyển con trỏ, gõ lướt, chọn bàn phím bằng quả địa cầu, gõ một tay.',
    en: 'hold space to move the cursor, glide to type, pick keyboards from the globe, type with one hand.',
    zh: '按住空格移动光标、滑行输入、用地球键选择键盘、单手输入。'
  },
  tags: ['phone', 'typing'],
  sections: [
    { id: 'space', title: { vi: 'giữ dấu cách để di chuyển con trỏ', en: 'hold space to move the cursor', zh: '按住空格移动光标' },
      lines: [tutorial.spaceLines], demo: 'space', words: 'cursor caret trackpad con trỏ 光标' },
    { id: 'glide', title: { vi: 'gõ lướt', en: 'glide typing', zh: '滑行输入' },
      lines: [{
        vi: 'trên iphone và ipad, lướt một ngón tay qua các phím của từ mà không nhấc lên. đổi hướng hoặc dừng nhẹ ở mỗi phím cần gõ.',
        en: 'on iphone and ipad, slide one finger through the keys of a word without lifting it. turn or pause slightly at each key you mean.',
        zh: '在 iphone 和 ipad 上，用一根手指依次滑过一个词的按键，不要抬起。在要输入的键上转向或稍作停留。'
      }, {
        vi: 'với kiểu nhập siêw việt, nhãn đổi ngay dưới ngón tay sau mỗi lựa chọn, và một lần lướt có thể gõ tới ba âm tiết. với telex và VNI, lướt qua các chữ cái không dấu.',
        en: 'with siêw việt input, the labels change under your finger after each choice, and one glide can hold up to three syllables. with telex and VNI, glide over the plain letters.',
        zh: '用 siêw việt 输入时，每次选择后标签会在手指下更换，一次滑行最多可以输入三个音节。用 telex 和 VNI 时，滑过不带符号的字母即可。'
      }, {
        vi: 'kết quả tốt nhất được gõ ngay; các lựa chọn khác hiện phía trên bàn phím. xóa lùi ngay sau đó bỏ cả lần lướt.',
        en: 'the best match is typed at once and the others show above the keyboard. backspace right after removes the whole glide.',
        zh: '最佳匹配会立即输入，其他匹配显示在键盘上方。随后马上按退格会撤销整次滑行。'
      }], demo: 'glide', words: 'swipe gliding slide vuốt lướt 滑动' },
    { id: 'shift', title: { vi: 'shift và viết hoa', en: 'shift and capitals', zh: 'shift 与大写' },
      lines: [{
        vi: 'chạm shift để viết hoa chữ tiếp theo, chạm hai lần để khóa chữ hoa, chạm lần nữa để tắt.',
        en: 'tap shift to capitalize the next letter, double tap for caps lock, tap again to turn it off.',
        zh: '轻点 shift 让下一个字母大写，连按两次锁定大写，再点一次关闭。'
      }], words: 'caps lock uppercase chữ hoa 大写' },
    { id: 'symbols', title: { vi: 'số và ký hiệu', en: 'numbers and symbols', zh: '数字和符号' },
      lines: [{
        vi: 'chạm 123 để mở số và ký hiệu. hoặc nhấn 123, trượt tới ký hiệu bạn cần rồi thả: ký hiệu được gõ và bàn phím trở về chữ cái.',
        en: 'tap 123 for numbers and symbols. or press 123, slide to the symbol you need and let go: it is typed and the keyboard returns to letters.',
        zh: '轻点 123 打开数字和符号。也可以按住 123，滑到需要的符号后松开：符号会输入，键盘随即回到字母。'
      }], words: '123 punctuation ký hiệu 符号' },
    { id: 'globe', title: { vi: 'chọn bàn phím bằng quả địa cầu', en: 'pick a keyboard from the globe', zh: '用地球键选择键盘' },
      lines: [tutorial.dragLines, tutorial.dragStill], demo: 'globe', words: 'switch language globe đổi ngôn ngữ 切换' },
    { id: 'one-handed', title: { vi: 'bàn phím một tay', en: 'one-handed keyboard', zh: '单手键盘' },
      lines: [{
        vi: 'trên iphone cầm dọc, giữ quả địa cầu rồi kéo tới "bàn phím một tay, bên trái" hoặc "bên phải". các phím thu gọn về một phía; dải bên cạnh đổi phía hoặc trả lại đủ rộng.',
        en: 'on an iphone held upright, hold the globe and drag to "one-handed keyboard, left" or "right". the keys shrink to that side; the strip beside them moves them across or restores the full width.',
        zh: '竖持 iphone 时，按住地球键并拖到“单手键盘（左）”或“（右）”。按键会缩到那一侧；旁边的长条可以换边或恢复全宽。'
      }], words: 'one hand thumb một tay 单手' }
  ]
};

const ortholinear: Guide = {
  id: 'ortholinear',
  title: { vi: 'bàn phím điện thoại thẳng cột', en: 'the ortholinear phone keyboard', zh: '手机直列键盘' },
  summary: {
    vi: 'phím xếp thành cột thẳng, có phím mũi tên, dấu phẩy và ngoặc ngay trên bàn phím chính.',
    en: 'keys in straight columns, with arrows, comma and brackets on the main page.',
    zh: '按键排成直列，主页面上就有方向键、逗号和括号。'
  },
  tags: ['phone'],
  sections: [
    { id: 'columns', title: { vi: 'thẳng cột hay so le', en: 'ortholinear or staggered', zh: '直列还是错列' },
      lines: [{
        vi: 'bàn phím thường xếp các hàng lệch nhau, thói quen từ máy đánh chữ. bàn phím thẳng cột xếp phím thành lưới: q, a và z nằm trên một đường thẳng, mọi phím cùng cỡ, nên ngón cái đi theo đường thẳng.',
        en: 'a regular keyboard shifts each row sideways, a habit left over from typewriters. an ortholinear keyboard is a grid: q, a and z share one column and every key is the same size, so your thumbs move in straight lines.',
        zh: '普通键盘每行都错开，这是打字机留下的习惯。直列键盘是网格：q、a、z 在同一列，每个键一样大，拇指可以直上直下。'
      }, tutorial.arrangementCompare], demo: 'arrangements', words: 'grid column staggered lưới cột 网格' },
    { id: 'board', title: { vi: 'bốn hàng phím', en: 'the four rows', zh: '四行按键' },
      lines: [{
        vi: 'hàng thứ hai kết thúc bằng ⏎. hàng thứ ba bắt đầu bằng ⇧, kết thúc bằng dấu phẩy và ⌫. hàng cuối có 123, quả địa cầu, ← →, dấu cách, ↓ ↑ và hai dấu ngoặc.',
        en: 'the second row ends with ⏎. the third starts with ⇧ and ends with comma and ⌫. the last has 123, the globe, ← →, space, ↓ ↑ and both brackets.',
        zh: '第二行以 ⏎ 结尾。第三行以 ⇧ 开头，以逗号和 ⌫ 结尾。最后一行是 123、地球键、← →、空格、↓ ↑ 和两个括号。'
      }, {
        vi: 'giữ một phím mũi tên để con trỏ chạy nhanh dần. ↑ và ↓ đi theo từng dòng.',
        en: 'hold an arrow and the cursor speeds up. ↑ and ↓ move by line.',
        zh: '按住方向键，光标会越走越快。↑ 和 ↓ 按行移动。'
      }, {
        vi: 'đây là bàn phím thật. gõ thử trên nó:',
        en: 'this is the real keyboard. try typing on it:',
        zh: '这就是真正的键盘，试着在上面输入：'
      }], phone: true, exercise: ['xin chào', 'bàn phím', 'ngón tay'], words: 'arrows brackets rows mũi tên ngoặc 方向键' },
    { id: 'choose', title: { vi: 'bật hoặc đổi cách xếp', en: 'turn it on or change it', zh: '开启或更改排列' },
      lines: [{
        vi: 'thẳng cột là mặc định. trong trang bàn phím, mỗi bàn phím có mục chọn cách xếp riêng: thẳng cột hoặc so le.',
        en: 'ortholinear is the default. on the keyboards page, each keyboard has its own arrangement setting: ortholinear or staggered.',
        zh: '默认就是直列。在键盘页面，每个键盘都可以单独设置排列：直列或错列。'
      }], link: { to: 'keyboards', label: { vi: 'mở trang bàn phím', en: 'open the keyboards page', zh: '打开键盘页面' } }, words: 'settings arrangement cài đặt 设置' }
  ]
};

const shuangpin: Guide = {
  id: 'shuangpin',
  title: { vi: 'microsoft shuangpin', en: 'microsoft shuangpin', zh: '微软双拼' },
  summary: {
    vi: 'gõ tiếng trung với đúng hai phím mỗi âm tiết.',
    en: 'type chinese with exactly two keys a syllable.',
    zh: '每个音节只按两个键输入中文。'
  },
  tags: ['chinese', 'typing', 'phone', 'computer'],
  sections: [
    { id: 'how', title: { vi: 'hai phím một âm tiết', en: 'two keys a syllable', zh: '一个音节两个键' },
      lines: [tutorial.pinyinShuangpin, tutorial.pinyinCompare], demo: 'shuangpin', words: '双拼 shuangpin pinyin double' },
    { id: 'keys', title: { vi: 'các phím trong hai lượt', en: 'the keys in both rounds', zh: '两轮的按键' },
      lines: [{
        vi: 'lượt đầu, mỗi chữ cái là thanh mẫu của nó, trừ ba phím: v là zh, i là ch, u là sh. lượt hai, cũng những phím đó mang vận mẫu. bảng thứ hai là sau khi đã chọn zh.',
        en: 'in the first round each letter is its own initial, except three: v is zh, i is ch, u is sh. in the second round the same keys carry the finals. the second chart is after choosing zh.',
        zh: '第一轮，每个字母就是它自己的声母，只有三个例外：v 是 zh，i 是 ch，u 是 sh。第二轮，同样的键代表韵母。第二张图是选了 zh 之后。'
      }, {
        vi: 'phím chỉ hiện vận mẫu đi được với thanh mẫu vừa chọn. trên bàn phím máy tính, ing nằm ở phím ;.',
        en: 'keys show only the finals that fit the initial you chose. on a computer keyboard, ing is on the ; key.',
        zh: '键上只显示能和所选声母搭配的韵母。在电脑键盘上，ing 在 ; 键。'
      }], demo: 'shuangpinKeys', words: 'finals initials vận mẫu thanh mẫu 韵母 声母 键位' },
    { id: 'zero', title: { vi: 'âm tiết không có thanh mẫu', en: 'syllables with no initial', zh: '零声母音节' },
      lines: [{
        vi: 'phím o (nhãn \') đứng thay cho thanh mẫu trống: an là o rồi j, er là o rồi r. với a và e cũng có thể gõ aa, ee.',
        en: 'the o key (labelled \') stands in for the missing initial: an is o then j, er is o then r. for a and e you can also type aa and ee.',
        zh: 'o 键（标签为 \'）代替缺少的声母：an 是 o 再 j，er 是 o 再 r。a 和 e 也可以打 aa、ee。'
      }], words: 'zero initial an er a e 零声母' },
    { id: 'choose', title: { vi: 'chọn chữ', en: 'choosing characters', zh: '选字' },
      lines: [{
        vi: 'dấu cách chọn từ đầu tiên, phím số chọn từ khác. nếu từ bạn chọn chỉ gồm vài âm tiết đầu, phần còn lại vẫn chờ để chọn tiếp. mỗi bàn phím tiếng trung viết ra giản thể hoặc phồn thể.',
        en: 'space picks the first word and a number picks another. if the word you pick covers only the first syllables, the rest waits for the next pick. each chinese keyboard writes simplified or traditional characters.',
        zh: '空格选第一个词，数字键选其他词。如果所选的词只包含前几个音节，其余部分会留着继续选。每个中文键盘可以输出简体或繁体。'
      }, {
        vi: 'shuangpin có trên mac, iphone, ipad và ngay trên trang này. thêm một bàn phím tiếng trung rồi chọn kiểu nhập shuangpin.',
        en: 'shuangpin works on mac, iphone, ipad and on this site. add a chinese keyboard, then choose shuangpin as its input.',
        zh: '双拼可以在 mac、iphone、ipad 和本网站上使用。添加一个中文键盘，再把输入方式选为双拼。'
      }], link: { to: 'keyboards', label: { vi: 'mở trang bàn phím', en: 'open the keyboards page', zh: '打开键盘页面' } }, words: 'candidates simplified traditional giản thể phồn thể 简体 繁体' }
  ]
};

const telex: Guide = {
  id: 'telex',
  title: { vi: 'telex và VNI', en: 'telex and VNI', zh: 'telex 和 VNI' },
  summary: {
    vi: 'giữ kiểu gõ bạn đã quen, viết ra quốc ngữ hoặc siêw việt.',
    en: 'keep the typing you already know, and write quốc ngữ or siêw việt.',
    zh: '沿用你熟悉的打法，输出 quốc ngữ 或 siêw việt。'
  },
  tags: ['typing', 'phone', 'computer'],
  sections: [
    { id: 'telex', title: { vi: 'telex', en: 'telex', zh: 'telex' }, lines: [tutorial.modeTelex], demo: 'telex', words: 'aa aw dd quoocs' },
    { id: 'vni', title: { vi: 'VNI', en: 'VNI', zh: 'VNI' }, lines: [tutorial.modeVni], demo: 'vni', words: 'numbers số 数字 quo61c' }
  ]
};

const switching: Guide = {
  id: 'switching',
  title: { vi: 'chuyển bàn phím', en: 'switching keyboards', zh: '切换键盘' },
  summary: {
    vi: 'một phím để đi qua danh sách bàn phím, nhấn hai lần để chọn thẳng.',
    en: 'one key to move through your keyboards, pressed twice to pick one directly.',
    zh: '一个键在键盘之间切换，连按两次直接选择。'
  },
  tags: ['computer', 'phone'],
  sections: [
    { id: 'list', title: { vi: 'danh sách bàn phím', en: 'your list of keyboards', zh: '键盘列表' }, lines: [tutorial.listLines, tutorial.nameFlash], demo: 'list', words: 'next keyboard switch key' },
    { id: 'tap', title: { vi: 'chạm và giữ phím chuyển', en: 'tapping and holding the switch key', zh: '轻点和按住切换键' }, lines: [tutorial.shiftLines], demo: 'tap', words: 'shift tap hold seconds' },
    { id: 'picker', title: { vi: 'nhấn hai lần để chọn', en: 'press twice to pick', zh: '连按两次选择' }, lines: [tutorial.pickerLines, tutorial.pickerKeys], demo: 'picker', words: 'double shift picker' },
    { id: 'range', title: { vi: 'chỉ xoay vòng các bàn phím gần đây', en: 'cycle only recent keyboards', zh: '只轮换最近的键盘' }, lines: [tutorial.rangeLines], demo: 'range', words: 'range recent' }
  ]
};

const suggestions: Guide = {
  id: 'suggestions',
  title: { vi: 'gợi ý và dấu câu', en: 'suggestions and punctuation', zh: '建议和标点' },
  summary: {
    vi: 'nhận phần còn lại của từ bằng tab, và để dấu câu tự dính vào từ.',
    en: 'take the rest of a word with tab, and let punctuation close up to the word.',
    zh: '用 tab 接受词的剩余部分，标点自动紧贴词尾。'
  },
  tags: ['typing', 'computer', 'phone'],
  sections: [
    { id: 'words', title: { vi: 'gợi ý từ', en: 'word suggestions', zh: '词语建议' }, lines: [tutorial.suggestionsLines, tutorial.suggestionsPick], demo: 'suggestions', words: 'completion tab autocomplete' },
    { id: 'punctuation', title: { vi: 'dấu câu thay dấu cách', en: 'punctuation replaces the space', zh: '标点取代空格' }, lines: [tutorial.punctuationLines], demo: 'punctuation', words: 'adaptive comma period dấu phẩy dấu chấm' }
  ]
};

/** In reading order: the siêw việt guide first. */
export const guides: Guide[] = [viet, mobile, ortholinear, shuangpin, telex, switching, suggestions];

/** The converter, listed among the guides and opened on its own page. */
export const converter = {
  id: 'viet.converter',
  title: { vi: 'bộ chuyển đổi siêw việt ↔ quốc ngữ', en: 'siêw việt ↔ quốc ngữ converter', zh: 'siêw việt ↔ quốc ngữ 转换器' } as Text,
  summary: {
    vi: 'gõ hoặc dán vào một bên, bên kia đổi theo ngay.',
    en: 'type or paste on either side and the other side follows.',
    zh: '在任意一侧输入或粘贴，另一侧随即转换。'
  } as Text,
  tags: ['spelling'] as Tag[],
  words: 'translate translator convert chuyển đổi dịch truyện kiều quốc ngữ 翻译 转换'
};
