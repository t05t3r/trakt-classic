import { isWebUrl } from '$lib/utils/url/isWebUrl.ts';
import { Extension, type JSONContent } from '@tiptap/core';

// Whether the words, typed as they stand, would link to the same address.
function leadsWhereItReads(
  words: ReadonlyArray<JSONContent>,
  href: string,
): boolean {
  if (!isWebUrl(href)) return false;

  const text = words.map((word) => word.text ?? '').join('');

  return href === (text.startsWith('www.') ? `http://${text}` : text);
}

// Read ahead of the library's own link. The field shows a link's words alone, so an
// address that is its own words stays text: once corrected, it leads where it reads.
export const BareAddress = Extension.create({
  name: 'bareAddress',
  // Above the link's 1000, since the first reader of a token is the one asked.
  priority: 1001,

  markdownTokenName: 'link',

  parseMarkdown: (token, helpers) => {
    const words = helpers.parseInline(token.tokens ?? []);
    const isNamed = token.raw?.startsWith('[');
    const isBare = !token.title && leadsWhereItReads(words, token.href);
    if (!isNamed || isBare) return words;

    return helpers.applyMark('link', words, {
      href: token.href,
      title: token.title || null,
    });
  },
});
