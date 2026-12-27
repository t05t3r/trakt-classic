import type { Editor } from '@tiptap/core';

/** Gives the editor a text as if it had opened with it: no change to report or to undo. */
export function setMarkdown(editor: Editor, markdown: string): void {
  editor
    .chain()
    .setMeta('addToHistory', false)
    .setContent(markdown, { contentType: 'markdown', emitUpdate: false })
    .run();
}
