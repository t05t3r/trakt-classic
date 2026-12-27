import type { Snippet } from 'svelte';

export type RichTextEditorProps = {
  // Markdown, read once: from then on the field holds the text.
  value: string;
  onchange: (markdown: string) => void;
  placeholder: string;
  label: string;
  // The id of the element that describes the field.
  describedBy?: string;
  // Keeps the text and the focus while it refuses input.
  isReadOnly?: boolean;
  // Drawn in the frame, under the tools.
  children?: Snippet;
};
