import { toUrl } from '$lib/utils/url/toUrl.ts';
import { Marked, type Token } from 'marked';
import { hasSpoilerTag } from '../hasSpoilerTag.ts';
import { leafTagsIn } from './leafTagsIn.ts';
import { leavesOf } from './leavesOf.ts';
import type { MarkdownNode } from './MarkdownNode.ts';
import { spoilerExtension } from './spoilerExtension.ts';
import { spoilerTagsIn } from './spoilerTagsIn.ts';
import { toPassages } from './toPassages.ts';

const WEB_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:']);

const MAX_NESTING = 32;

// The group keeps each mention in the split, at the odd places.
const MENTION = /(?<![\p{L}\p{N}_])(@[\p{L}\p{N}_-]+)/u;

const marked = new Marked({ gfm: true, breaks: true }, spoilerExtension());

function childTokensOf(token: Token): Token[] {
  if (!('tokens' in token)) return [];
  return token.tokens ?? [];
}

function inlineChildrenOf(token: Token): ReadonlyArray<MarkdownNode> {
  return toInlineNodes(childTokensOf(token));
}

function textOf(token: Token): string {
  if (!('text' in token) || typeof token.text !== 'string') return token.raw;
  return token.text;
}

function toTextNodes(token: Token): ReadonlyArray<MarkdownNode> {
  return textOf(token)
    .replaceAll('&nbsp;', '\u00A0')
    .split(MENTION)
    .flatMap((text, index): ReadonlyArray<MarkdownNode> =>
      text ? [{ kind: index % 2 === 1 ? 'mention' : 'text', text }] : []
    );
}

function webHrefOf(token: Token): string | undefined {
  if (!('href' in token) || typeof token.href !== 'string') return undefined;

  const protocol = toUrl(token.href)?.protocol;
  if (!protocol || !WEB_PROTOCOLS.has(protocol)) return undefined;

  return token.href;
}

function toLinkNode(token: Token): MarkdownNode {
  const href = webHrefOf(token);
  if (!href) return { kind: 'text', text: token.raw };

  return { kind: 'link', href, children: inlineChildrenOf(token) };
}

function toInlineNode(token: Token): ReadonlyArray<MarkdownNode> {
  switch (token.type) {
    case 'text':
    case 'escape':
      return toTextNodes(token);
    case 'strong':
      return [{ kind: 'strong', children: inlineChildrenOf(token) }];
    case 'em':
      return [{ kind: 'emphasis', children: inlineChildrenOf(token) }];
    case 'del':
      return [{ kind: 'strikethrough', children: inlineChildrenOf(token) }];
    case 'spoilerTag':
      return [{ kind: 'spoilerTag', text: token.raw }];
    case 'br':
      return [{ kind: 'break' }];
    case 'link':
      return [toLinkNode(token)];
    default:
      return [{ kind: 'text', text: token.raw }];
  }
}

function toInlineNodes(tokens: Token[]): ReadonlyArray<MarkdownNode> {
  return tokens.flatMap(toInlineNode);
}

function listItemsOf(token: Token): Token[] {
  if (!('items' in token) || !Array.isArray(token.items)) return [];
  return token.items;
}

// A tight list item holds its line as a block text with inline tokens.
function toBlockText(token: Token): ReadonlyArray<MarkdownNode> {
  const children = childTokensOf(token);
  if (children.length === 0) return toTextNodes(token);

  return toInlineNodes(children);
}

function toBlockNode(token: Token): ReadonlyArray<MarkdownNode> {
  switch (token.type) {
    case 'space':
    case 'def':
      return [];
    case 'paragraph':
      return [{ kind: 'paragraph', children: inlineChildrenOf(token) }];
    case 'heading':
      return [{
        kind: 'paragraph',
        children: [{ kind: 'strong', children: inlineChildrenOf(token) }],
      }];
    case 'blockquote':
      return [{ kind: 'quote', children: toBlockNodes(childTokensOf(token)) }];
    case 'text':
      return toBlockText(token);
    // A tight task item's box stays on the item's line, as its text.
    case 'checkbox':
      return [{ kind: 'text', text: token.raw }];
    case 'list':
      return [{
        kind: 'list',
        ordered: 'ordered' in token && token.ordered === true,
        children: listItemsOf(token).flatMap(toBlockNode),
      }];
    case 'list_item':
      return [{
        kind: 'listItem',
        children: toBlockNodes(childTokensOf(token)),
      }];
    default:
      return [{
        kind: 'paragraph',
        children: [{ kind: 'text', text: token.raw.trim() }],
      }];
  }
}

function toBlockNodes(tokens: Token[]): ReadonlyArray<MarkdownNode> {
  return tokens.flatMap(toBlockNode);
}

function nestsWithin(
  nodes: ReadonlyArray<MarkdownNode>,
  levels: number,
): boolean {
  return nodes.every((node) => {
    if (!('children' in node)) return true;
    if (levels === 0) return false;

    return nestsWithin(node.children, levels - 1);
  });
}

function toRawTextNodes(markdown: string): ReadonlyArray<MarkdownNode> {
  return [{ kind: 'paragraph', children: [{ kind: 'text', text: markdown }] }];
}

// The render recurses once per level, and engines name a stack overflow
// differently, so a deep body or any parse failure shows as its raw text.
function parseNodes(markdown: string): ReadonlyArray<MarkdownNode> {
  try {
    const nodes = toBlockNodes(marked.lexer(markdown));
    return nestsWithin(nodes, MAX_NESTING) ? nodes : toRawTextNodes(markdown);
  } catch {
    return toRawTextNodes(markdown);
  }
}

function keepsEveryTag(
  nodes: ReadonlyArray<MarkdownNode>,
  markdown: string,
): boolean {
  const kept = leafTagsIn(leavesOf(nodes)).map(({ tag }) => tag);
  return kept.join() === spoilerTagsIn(markdown).join();
}

export function toMarkdownNodes(markdown: string): ReadonlyArray<MarkdownNode> {
  const nodes = parseNodes(markdown);
  if (!hasSpoilerTag(markdown)) return nodes;

  // A tag the parse lost would leave its spoiler in clear.
  return toPassages(
    keepsEveryTag(nodes, markdown) ? nodes : toRawTextNodes(markdown),
  );
}
