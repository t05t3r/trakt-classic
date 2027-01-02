import { isBlock } from './_internal/isBlock.ts';
import { leavesOf } from './_internal/leavesOf.ts';
import type { MarkdownNode } from './_internal/MarkdownNode.ts';
import { toMarkdownNodes } from './_internal/toMarkdownNodes.ts';

const SEGMENTER = new Intl.Segmenter(undefined, { granularity: 'word' });

// Joined first, since a mark may cut a word in two.
function textOf(node: MarkdownNode): string {
  if (node.kind === 'text') return node.text;
  if (!('children' in node)) return ' ';

  const text = node.children.map(textOf).join('');
  return isBlock(node) ? `\n${text}\n` : text;
}

/** The words a text shows as Markdown, each mention being one. */
export function countWords(markdown: string): number {
  const nodes = toMarkdownNodes(markdown);
  const mentions = leavesOf(nodes).filter(({ kind }) => kind === 'mention');
  const words = [...SEGMENTER.segment(nodes.map(textOf).join(''))].filter(
    ({ isWordLike }) => isWordLike,
  );

  return mentions.length + words.length;
}
