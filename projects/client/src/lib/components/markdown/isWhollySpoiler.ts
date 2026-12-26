import { isBlankLeaf } from './_internal/isBlankLeaf.ts';
import type { MarkdownNode } from './_internal/MarkdownNode.ts';
import { toMarkdownNodes } from './_internal/toMarkdownNodes.ts';
import { hasSpoilerTag } from './hasSpoilerTag.ts';

function hasTextInClear(node: MarkdownNode): boolean {
  if (node.kind === 'spoiler') return false;
  if ('children' in node) return node.children.some(hasTextInClear);

  return !isBlankLeaf(node);
}

function hasSpoiler(node: MarkdownNode): boolean {
  if (node.kind === 'spoiler') return true;
  return 'children' in node && node.children.some(hasSpoiler);
}

/** Whether all of a text stands in spoiler tags, `&nbsp;` being an empty line. */
export function isWhollySpoiler(text: string): boolean {
  // Most texts hold no tag, so they are not parsed a second time.
  if (!hasSpoilerTag(text)) return false;

  const nodes = toMarkdownNodes(text);
  return nodes.some(hasSpoiler) && !nodes.some(hasTextInClear);
}
