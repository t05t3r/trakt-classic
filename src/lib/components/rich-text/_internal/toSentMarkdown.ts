import { MENTION } from '#lib/components/markdown/MENTION.ts';
import { replaceAddresses } from '#lib/components/markdown/replaceAddresses.ts';
import { trimBlankLines } from '#lib/components/markdown/trimBlankLines.ts';

const TYPED_BY_ENTITY = new Map([
  ['&amp;', '&'],
  ['&lt;', '<'],
  ['&gt;', '>'],
]);
const ENTITY = new RegExp([...TYPED_BY_ENTITY.keys()].join('|'), 'g');

const ESCAPED_SPOILER_TAG = /\\\[(\/?spoiler)\\\]/gi;

const INNER_UNDERSCORE =
  /(?<=[\p{L}\p{N}](?:\\_)*)\\_(?=(?:\\_)*[\p{L}\p{N}])/gu;

const WORD = /\S+/g;
const MENTION_AT_END = new RegExp(`${MENTION.source}$`, MENTION.flags);

// The first character of a name keeps its backslash, or it could open italics.
function unescapeMentions(word: string): string {
  return word.replaceAll('\\_', (escaped, offset: number) => {
    const before = word.slice(0, offset).replaceAll('\\_', '_');
    return MENTION_AT_END.test(before) ? '_' : escaped;
  });
}

// The last backslash of an address may stand before a character outside it.
function unescapeAddress(address: string): string {
  return address.replace(/\\(.?)/g, '$1');
}

/** The editor's Markdown as it is sent: what the writer typed, where the editor escaped more than it had to. */
export function toSentMarkdown(markdown: string): string {
  // Trimmed first, since a typed `&nbsp;` is told from an empty line by its entity.
  const withTags = trimBlankLines(markdown)
    .replace(ENTITY, (entity) => TYPED_BY_ENTITY.get(entity) ?? entity)
    .replace(ESCAPED_SPOILER_TAG, '[$1]');

  return replaceAddresses(withTags, unescapeAddress)
    .replace(WORD, unescapeMentions)
    .replace(INNER_UNDERSCORE, '_');
}
