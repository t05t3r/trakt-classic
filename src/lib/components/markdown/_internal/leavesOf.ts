import type { MarkdownNode } from './MarkdownNode.ts';

/** The nodes that hold no others, in reading order. */
export function leavesOf(
  nodes: ReadonlyArray<MarkdownNode>,
): ReadonlyArray<MarkdownNode> {
  return nodes.flatMap((node) =>
    'children' in node ? leavesOf(node.children) : [node]
  );
}
