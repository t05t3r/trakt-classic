import type { MarkdownNode } from './MarkdownNode.ts';

/** Whether a node that holds no others prints nothing but space. */
export function isBlankLeaf(node: MarkdownNode): boolean {
  return node.kind === 'break' ||
    (node.kind === 'text' && node.text.trim() === '');
}
