import { showsSame } from '#lib/components/markdown/showsSame.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import type { Editor } from '@tiptap/core';
import { toSentMarkdown } from './toSentMarkdown.ts';

/** Whether the editor would send a text that shows the same as the one it was given. */
export function keepsText(editor: Editor, markdown: string): boolean {
  const manager = assertDefined(editor.markdown);

  try {
    const document = editor.schema.nodeFromJSON(manager.parse(markdown));
    return showsSame(
      markdown,
      toSentMarkdown(manager.serialize(document.toJSON())),
    );
  } catch {
    // What the editor has no node for, a heading, or a nesting too deep to read,
    // whose error each engine names in its own way.
    return false;
  }
}
