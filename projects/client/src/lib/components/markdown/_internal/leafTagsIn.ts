import type { MarkdownNode } from './MarkdownNode.ts';
import { spoilerTagsIn } from './spoilerTagsIn.ts';

/** The spoiler tags of the leaves, in order, each with its leaf's index. */
export function leafTagsIn(leaves: ReadonlyArray<MarkdownNode>) {
  return leaves.flatMap((leaf, index) =>
    'text' in leaf
      ? spoilerTagsIn(leaf.text).map((tag) => ({ tag, index }))
      : []
  );
}
