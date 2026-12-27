import type { MarkdownNode } from './_internal/MarkdownNode.ts';
import { toMarkdownNodes } from './_internal/toMarkdownNodes.ts';
import { trimBlankLines } from './trimBlankLines.ts';

type Nodes = ReadonlyArray<MarkdownNode>;

// A backslash splits the text around it, which shows nowhere.
function withJoinedText(nodes: Nodes): Nodes {
  return nodes.reduce<MarkdownNode[]>((joined, node) => {
    const last = joined.at(-1);

    if (node.kind === 'text' && last?.kind === 'text') {
      joined[joined.length - 1] = { ...last, text: last.text + node.text };
      return joined;
    }

    joined.push(
      'children' in node
        ? { ...node, children: withJoinedText(node.children) }
        : node,
    );
    return joined;
  }, []);
}

function viewOf(markdown: string): string {
  return JSON.stringify(
    withJoinedText(toMarkdownNodes(trimBlankLines(markdown))),
  );
}

/** Whether two texts look the same as Markdown, but for the space around them. */
export function showsSame(one: string, other: string): boolean {
  return viewOf(one) === viewOf(other);
}
