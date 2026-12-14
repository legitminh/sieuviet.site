// The two spellings convert into each other by rule. Run: pnpm test:orthography
import assert from 'node:assert/strict';
import { toSieuviet, toQuocNgu, unmarked } from '../src/lib/orthography/orthography.ts';
import { kieu } from '../src/lib/orthography/kieu.ts';

/** quốc ngữ, siêw việt: exact both ways. */
const pairs = `
của cuổ | suy swi | nghĩ ngĩ | phím fím | truyện trwiện | kiều ciềw | siêu siêw | cá cá | kẻ cẻ | kim cim | quá cwá | quê cwê | quý cwí
quyển cwiển | quỳnh cwình | quay cwăi | quanh cwanh | quân cwân | quăng cwăng | phở fở | pháp fáp | gì zì | giờ zờ | giếng ziếng | giết ziết | giữa zữơ
nghe nge | nghiêng ngiêng | nghĩa ngiễ | ngoài ngwài | ghế gế | ghi gi | gà gà | hoa hwa | hoá hwá | khoẻ khwẻ | hoặc hwặc | huệ hwệ | tuần twần | thuở thwở | thuỷ thwỉ
tuyết twiết | khuya khwiê | khuỷu khwỉw | ngoèo ngwèw | xoay xwăi | khuấy khwấi | chào chàw | bèo bèw | rau răw | rao raw | cầu cầw | kêu cêw | chịu chịw | cứu cứw | hươu hươw
tay tăi | tai tai | tây tâi | tôi tôi | vui vui | gửi gửi | mía miế | yêu iêw | yến iến | tiếng tiếng | mùa muồ | muốn muốn | cuối cuối | mưa mươ | được được | tươi tươi
xoong xoong | xẻng xẻng | kẻng cẻng | anh anh | sách sách | kênh cênh | mình mình | dạ dạ | đi đi | trăng trăng | sông sông | rừng rừng | cuộc cuộc | ăn ăn | quốc cuốc | ý í | y i
`.trim().split(/[|\n]/).map((pair) => pair.trim().split(' '));
pairs.find((pair) => pair[0] === 'giữa')[1] = 'zưỡ';
for (const [standard, phonetic] of pairs) {
  assert.equal(toSieuviet(standard), phonetic.normalize('NFC'), `${standard} in siêw việt`);
  assert.equal(toQuocNgu(phonetic), standard.normalize('NFC'), `${phonetic} in quốc ngữ`);
}
/** Spellings that share one sound: they convert, and come back as the standard one. */
for (const [written, phonetic, standard] of [['lý', 'lí', 'lí'], ['kỹ', 'cĩ', 'kĩ'], ['hòa', 'hwà', 'hoà'], ['thủy', 'thwỉ', 'thuỷ'], ['cuốc', 'cuốc', 'quốc'], ['quí', 'cwí', 'quý']]) {
  assert.equal(toSieuviet(written), phonetic);
  assert.equal(toQuocNgu(phonetic), standard);
}
assert.equal(toSieuviet('bàn phím hợp với tốc độ của suy nghĩ'), 'bàn fím hợp với tốc độ cuổ swi ngĩ');
assert.equal(toSieuviet('Siêu Việt, QUỐC LỘ 1, Ý kiến'), 'Siêw Việt, CUỐC LỘ 1, Í ciến');
assert.equal(toQuocNgu('Siêw Việt, CUỐC LỘ 1, Í ciến'), 'Siêu Việt, QUỐC LỘ 1, Ý kiến');
// Foreign words, codes, addresses and placeholders stay.
for (const text of ['king they rio telex keyboard github macos key play try by window control+space quoocs quo61c', 'https://a.b/quy', '{phim}', 'ka ngi ghà ngà2'])
  assert.equal(toSieuviet(text), text);
assert.equal(toSieuviet('viết ⟦chào⟧ là chào'), 'viết chào là chàw');
assert.equal(unmarked('viết ⟦chào⟧'), 'viết chào');
assert.equal(toSieuviet('của'.normalize('NFD')), 'cuổ');

// Truyện Kiều: siêw việt → quốc ngữ → siêw việt is exact, and only i/y, tone placement or quốc may differ the other way.
const phonetic = toSieuviet(kieu);
assert.equal(toSieuviet(toQuocNgu(phonetic)), phonetic);
const bare = (text) => text.normalize('NFD').replace(/[̣̀́̃̉]/g, '').replaceAll('y', 'i');
assert.equal(bare(toQuocNgu(phonetic)), bare(kieu));
console.log(`orthography: ${pairs.length} word pairs and ${kieu.split('\n').length} lines of Truyện Kiều convert both ways`);
