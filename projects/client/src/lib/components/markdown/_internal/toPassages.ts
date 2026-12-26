import { isBlankLeaf } from './isBlankLeaf.ts';
import { leafTagsIn } from './leafTagsIn.ts';
import { leavesOf } from './leavesOf.ts';
import type { MarkdownNode } from './MarkdownNode.ts';

type Nodes = ReadonlyArray<MarkdownNode>;

const BLOCKS: ReadonlySet<MarkdownNode['kind']> = new Set([
  'paragraph',
  'quote',
  'list',
  'listItem',
]);

type Branch = Extract<MarkdownNode, { children: Nodes }>;

function isBranch(node: MarkdownNode): node is Branch {
  return 'children' in node;
}

type Span = { start: number; end: number };

// Each opening tag to the closing one of its depth, or else to the next one.
// Read from the end, where the next closing tag is already known.
function spansOf(leaves: Nodes): ReadonlyArray<Span> {
  const unpaired: number[] = [];
  const spans: Span[] = [];
  let nextClosing: number | undefined;

  for (const { tag, index } of leafTagsIn(leaves).toReversed()) {
    if (tag === 'close') {
      unpaired.push(index);
      nextClosing = index;
      continue;
    }

    const end = unpaired.pop() ?? nextClosing;
    if (end !== undefined) spans.push({ start: index, end });
  }

  return spans.toReversed();
}

// The leaves of each passage in order: a spoiler, with those inside it or across its end.
function passagesIn(leaves: Nodes): ReadonlyArray<Nodes> {
  return spansOf(leaves)
    .reduce<Span[]>((passages, { start, end }) => {
      const last = passages.at(-1);

      if (last && start <= last.end) last.end = Math.max(last.end, end);
      else passages.push({ start, end });

      return passages;
    }, [])
    .map(({ start, end }) => leaves.slice(start, end + 1));
}

// A passage's tags, and the empty lines at its two ends.
function edgesOf(passage: Nodes): Nodes {
  const isFilled = (leaf: MarkdownNode) =>
    leaf.kind !== 'spoilerTag' && !isBlankLeaf(leaf);
  const first = passage.findIndex(isFilled);
  const last = passage.findLastIndex(isFilled);

  return passage.filter((leaf, index) =>
    leaf.kind === 'spoilerTag' || index < first || index > last
  );
}

function withoutLeaves(
  nodes: Nodes,
  dropped: ReadonlySet<MarkdownNode>,
): Nodes {
  return nodes.flatMap((node): Nodes => {
    if (dropped.has(node)) return [];
    if (!isBranch(node) || node.children.length === 0) return [node];

    const children = withoutLeaves(node.children, dropped);
    return children.length === 0 ? [] : [{ ...node, children }];
  });
}

type PassageOfLeaf = ReadonlyMap<MarkdownNode, number>;

// The passage that hides all of a node, if one does.
function passageOf(
  node: MarkdownNode,
  passageOfLeaf: PassageOfLeaf,
): number | undefined {
  if (BLOCKS.has(node.kind)) return undefined;

  const passages = leavesOf([node]).map((leaf) => passageOfLeaf.get(leaf));
  // A reveal is a button, which may not sit inside a link, so a link hides whole.
  if (node.kind === 'link') {
    return passages.find((passage) => passage !== undefined);
  }

  const first = passages.at(0);
  return passages.every((passage) => passage === first) ? first : undefined;
}

type Run = { passage: number | undefined; nodes: MarkdownNode[] };

// Neighbours that one passage hides share a reveal.
function toRuns(nodes: Nodes, passageOfLeaf: PassageOfLeaf): Run[] {
  return nodes.reduce<Run[]>((runs, node) => {
    const passage = passageOf(node, passageOfLeaf);
    const last = runs.at(-1);

    if (last && last.passage === passage) last.nodes.push(node);
    else runs.push({ passage, nodes: [node] });

    return runs;
  }, []);
}

function withReveals(nodes: Nodes, passageOfLeaf: PassageOfLeaf): Nodes {
  return toRuns(nodes, passageOfLeaf).flatMap(({ passage, nodes }): Nodes => {
    if (passage === undefined) {
      return nodes.map((node) =>
        isBranch(node)
          ? { ...node, children: withReveals(node.children, passageOfLeaf) }
          : node
      );
    }

    if (leavesOf(nodes).every(isBlankLeaf)) return nodes;

    return [{ kind: 'spoiler', passage, children: nodes }];
  });
}

/**
 * Pairs the spoiler tags of a body, hides all that stands between two of them,
 * and numbers each spoiler, so its parts can open together.
 */
export function toPassages(nodes: Nodes): Nodes {
  const passages = passagesIn(leavesOf(nodes));
  const passageOfLeaf = new Map(
    passages.flatMap((leaves, passage) =>
      leaves.map((leaf) => [leaf, passage] as const)
    ),
  );

  return withReveals(
    withoutLeaves(nodes, new Set(passages.flatMap(edgesOf))),
    passageOfLeaf,
  );
}
