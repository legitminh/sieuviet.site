// Small interface labels of the intro, the guides and the converter.
import type { Text } from '../copy.svelte';

export const labels = {
  tagline: { vi: 'bàn phím hợp với tốc độ của suy nghĩ', en: 'a keyboard to match how fast you think', zh: '跟得上你思考速度的键盘' },
  search: { vi: 'tìm hướng dẫn', en: 'search the guides', zh: '搜索教程' },
  count: { vi: '{count} / {total} hướng dẫn', en: '{count} of {total} guides', zh: '{count} / {total} 篇教程' },
  found: { vi: '{count} kết quả', en: '{count} results', zh: '{count} 个结果' },
  none: { vi: 'không có hướng dẫn nào khớp. thử từ ngắn hơn hoặc bỏ bớt nhãn.', en: 'no guide matches. try a shorter word or turn off a tag.', zh: '没有匹配的教程。试试更短的词，或取消一个标签。' },
  tags: { vi: 'nhãn', en: 'tags', zh: '标签' },
  spelling: { vi: 'cách viết', en: 'spelling', zh: '写法' },
  typing: { vi: 'cách gõ', en: 'typing', zh: '输入' },
  phone: { vi: 'điện thoại', en: 'phone', zh: '手机' },
  computer: { vi: 'máy tính', en: 'computer', zh: '电脑' },
  chinese: { vi: 'tiếng trung', en: 'chinese', zh: '中文' },
  contents: { vi: 'mục lục', en: 'contents', zh: '目录' },
  allGuides: { vi: 'mọi hướng dẫn', en: 'all guides', zh: '全部教程' },
  toContents: { vi: 'về mục lục', en: 'back to contents', zh: '回到目录' },
  print: { vi: 'in thành sách', en: 'print as a book', zh: '打印成册' },
  install: { vi: 'cài đặt', en: 'install', zh: '安装' },
  tryKeyboard: { vi: 'thử bàn phím', en: 'try the keyboard', zh: '试用键盘' },
  manage: { vi: 'quản lý bàn phím', en: 'manage keyboards', zh: '管理键盘' },
  source: { vi: 'mã nguồn', en: 'source', zh: '源代码' },
  // Two spellings side by side.
  quocNgu: { vi: 'quốc ngữ', en: 'quốc ngữ', zh: 'quốc ngữ' },
  sieuviet: { vi: 'siêw việt', en: 'siêw việt', zh: 'siêw việt' },
  change: { vi: 'thay đổi', en: 'change', zh: '变化' },
  example: { vi: 'ví dụ', en: 'example', zh: '例子' },
  inputMethod: { vi: 'kiểu nhập', en: 'input method', zh: '输入法' },
  writes: { vi: 'viết ra', en: 'writes', zh: '输出' },
  share: {
    vi: 'trong {total} từ mở đầu truyện kiều, {changed} từ đổi cách viết.',
    en: 'of the first {total} words of the tale of kiều, {changed} are spelled differently.',
    zh: '《金云翘传》开头的 {total} 个词中，有 {changed} 个写法不同。'
  },
  // Rounds of the key charts.
  afterChoice: { vi: 'sau {choice}', en: 'after {choice}', zh: '选 {choice} 之后' },
  // Exercises.
  exercise: { vi: 'bài tập', en: 'exercise', zh: '练习' },
  write: { vi: 'viết từ này bằng siêw việt', en: 'write this in siêw việt', zh: '用 siêw việt 写出' },
  typeHere: { vi: 'gõ ở đây', en: 'type here', zh: '在此输入' },
  wrong: { vi: '"{typed}" chưa đúng. gõ lại từ, hoặc xem gợi ý.', en: '"{typed}" is not it yet. type the word again, or see the hint.', zh: '“{typed}” 还不对。重新输入，或查看提示。' },
  right: { vi: 'đúng: {word}', en: 'correct: {word}', zh: '正确：{word}' },
  hint: { vi: 'gợi ý', en: 'hint', zh: '提示' },
  skip: { vi: 'bỏ qua', en: 'skip', zh: '跳过' },
  again: { vi: 'làm lại', en: 'start over', zh: '重新开始' },
  done: { vi: 'xong cả {count} từ.', en: 'all {count} done.', zh: '{count} 个全部完成。' },
  soundKeys: { vi: 'phím siêw việt', en: 'siêw việt keys', zh: 'siêw việt 按键' },
  ownKeys: { vi: 'bàn phím của tôi', en: 'my own keyboard', zh: '我自己的键盘' },
  answers: { vi: 'đáp án', en: 'answers', zh: '答案' },
  // Converter.
  copy: { vi: 'sao chép', en: 'copy', zh: '复制' },
  copied: { vi: 'đã chép', en: 'copied', zh: '已复制' },
  clear: { vi: 'xóa hết', en: 'clear', zh: '清空' },
  kieu: { vi: 'mở đầu truyện kiều', en: 'opening of the tale of kiều', zh: '《金云翘传》开头' },
  rules: { vi: 'xem từng quy tắc', en: 'see every rule', zh: '查看全部规则' },
  converterNote: {
    vi: 'đổi theo quy tắc, ngay trên máy bạn. từ không phải tiếng việt giữ nguyên. từ ⟪quốc⟫ đổi về là ⟦quốc⟧, và i sau phụ âm đổi về là i (⟪lý⟫ → ⟦lí⟧).',
    en: 'converted by rule, on your device. words that are not vietnamese stay as they are. going back, ⟪quốc⟫ becomes quốc, and i after a consonant stays i (⟪lý⟫ → lí).',
    zh: '在你的设备上按规则转换。非越南语的词保持不变。转换回去时，⟪quốc⟫ 变为 quốc，辅音后的 i 仍写 i（⟪lý⟫ → lí）。'
  }
} satisfies Record<string, Text>;
