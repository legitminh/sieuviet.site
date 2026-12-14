// Search over every guide, every section of a guide and the converter. A query matches in any interface
// language and either spelling, without accents; a section opens its place on the guide's one page.
import { toSieuviet, unmarked } from '../../orthography/orthography';
import type { Text } from '../copy.svelte';
import { converter, guides, type Section, type Tag } from './guides';

export interface Entry {
  /** The hash that opens it. */
  path: string;
  title: Text;
  summary: Text;
  tags: Tag[];
  /** The guide this is a section of; none for a guide itself. */
  guide?: Text;
  /** Folded text by how much a match in it says: title, then key words and examples, then everything. */
  fields: [string, string, string];
}

/** Lowercase without accents, đ as d, everything but letters and digits as spaces. */
export const fold = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const every = (text: Text | undefined) => text ? [unmarked(text.vi), toSieuviet(text.vi), text.en, text.zh ?? ''].join(' ').replace(/[⟦⟧⟪⟫]/g, '') : '';
const both = (words: string[] = []) => words.flatMap((word) => [unmarked(word), toSieuviet(word)]).join(' ');
const field = (...parts: string[]) => ` ${fold(parts.join(' '))} `;

const ofSection = (section: Section) => [both(section.rule?.from), section.rule?.to ?? '', both(section.samples), both(section.exercise), section.words ?? ''].join(' ');
export const entries: Entry[] = [
  ...guides.map((guide): Entry => ({ path: `intro.${guide.id}`, title: guide.title, summary: guide.summary, tags: guide.tags,
    fields: [field(every(guide.title)), field(every(guide.summary), guide.id), ''] })),
  { path: `intro.${converter.id}`, title: converter.title, summary: converter.summary, tags: converter.tags,
    fields: [field(every(converter.title)), field(every(converter.summary), converter.words), ''] }
];
// The converter belongs beside the siêw việt guide.
entries.splice(1, 0, entries.pop()!);
const sections: Entry[] = guides.flatMap((guide) => guide.sections.map((section): Entry => ({
  path: `intro.${guide.id}.${section.id}`, title: section.title, summary: section.lines?.[0] ?? guide.summary, tags: guide.tags, guide: guide.title,
  fields: [field(every(section.title)), field(ofSection(section)), field(...(section.lines ?? []).map(every))]
})));

/** A Latin word matches from the start of a word; Chinese has no spaces, so it matches anywhere. */
const has = (text: string, word: string) => text.includes(/\p{Script=Han}/u.test(word) ? word : ` ${word}`);
/** Every guide with all of the tags; with a query, the guides and sections holding all its words, best match first. */
export function search(query: string, tags: ReadonlySet<Tag> = new Set()): Entry[] {
  const words = fold(query).split(' ').filter(Boolean);
  const tagged = (words.length ? [...entries, ...sections] : entries).filter((entry) => [...tags].every((tag) => entry.tags.includes(tag)));
  if (!words.length) return tagged;
  const rank = ({ fields }: Entry) => {
    let text = '';
    for (let level = 0; level < fields.length; level++) {
      text += fields[level];
      if (words.every((word) => has(text, word))) return level;
    }
    return -1;
  };
  return tagged.map((entry) => ({ entry, rank: rank(entry) })).filter((match) => match.rank >= 0)
    .sort((a, b) => a.rank - b.rank).map((match) => match.entry);
}
