import { MARKED } from './_internal/MARKED.ts';

type LinkText = { raw: string; isAddress: boolean };

// The parser throws on a nesting too deep, which then shows as its raw text.
function linksIn(markdown: string): ReadonlyArray<LinkText> {
  const links: LinkText[] = [];

  try {
    MARKED.walkTokens(MARKED.lexer(markdown), (token) => {
      if (token.type !== 'link') return;
      const isAddress = token.autolink === true;
      links.push({ raw: token.raw, isAddress });
      // An address among a named link's words is part of that link.
      if (!isAddress) token.tokens = [];
    });
  } catch {
    return [];
  }

  return links;
}

/** Replaces each address that Markdown links as it stands in the text, not the one of a named link. */
export function replaceAddresses(
  markdown: string,
  replace: (address: string) => string,
): string {
  // A named link is stepped over, since its words may be an address too.
  const { done, rest } = linksIn(markdown).reduce(
    ({ done, rest }, { raw, isAddress }) => {
      const start = rest.indexOf(raw);
      if (start === -1) return { done, rest };

      return {
        done: done + rest.slice(0, start) + (isAddress ? replace(raw) : raw),
        rest: rest.slice(start + raw.length),
      };
    },
    { done: '', rest: markdown },
  );

  return done + rest;
}
