import type { MarkdownNode } from './MarkdownNode.ts';

const BLOCKS: ReadonlySet<MarkdownNode['kind']> = new Set([
  'paragraph',
  'quote',
  'list',
  'listItem',
]);

/** Whether a node stands on lines of its own. */
export function isBlock(node: MarkdownNode): boolean {
  return BLOCKS.has(node.kind);
}
