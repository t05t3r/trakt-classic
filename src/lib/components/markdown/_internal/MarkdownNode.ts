export type MarkdownNode =
  | { kind: 'paragraph'; children: ReadonlyArray<MarkdownNode> }
  | { kind: 'quote'; children: ReadonlyArray<MarkdownNode> }
  | { kind: 'strong'; children: ReadonlyArray<MarkdownNode> }
  | { kind: 'emphasis'; children: ReadonlyArray<MarkdownNode> }
  | { kind: 'strikethrough'; children: ReadonlyArray<MarkdownNode> }
  // The parts of a spoiler over several paragraphs share its passage.
  | {
      kind: 'spoiler';
      passage: number;
      children: ReadonlyArray<MarkdownNode>;
    }
  | { kind: 'list'; ordered: boolean; children: ReadonlyArray<MarkdownNode> }
  | { kind: 'listItem'; children: ReadonlyArray<MarkdownNode> }
  | { kind: 'link'; href: string; children: ReadonlyArray<MarkdownNode> }
  | { kind: 'break' }
  | { kind: 'mention'; text: string }
  // Left with no partner, it prints as written.
  | { kind: 'spoilerTag'; text: string }
  | { kind: 'text'; text: string };
