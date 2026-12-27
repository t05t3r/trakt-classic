import type { Editor } from '@tiptap/core';

// One empty paragraph. An empty list or quote draws a mark of its own.
export function isBlank({ state: { doc } }: Editor): boolean {
  return doc.childCount === 1 && doc.firstChild?.isTextblock === true &&
    doc.content.size === 2;
}
