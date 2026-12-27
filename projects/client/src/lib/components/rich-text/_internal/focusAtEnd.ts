import type { Editor } from '@tiptap/core';

// Not the editor's own `focus`, which takes the focus once more a frame later.
export function focusAtEnd(editor: Editor) {
  editor.view.dom.focus({ preventScroll: true });
  editor.chain()
    .setTextSelection(editor.state.doc.content.size)
    .scrollIntoView()
    .run();
}
