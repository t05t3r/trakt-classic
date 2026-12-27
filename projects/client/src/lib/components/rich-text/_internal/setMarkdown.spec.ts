import { createEmptyRichTextEditor } from '$test/beds/rich-text/createEmptyRichTextEditor.ts';
import { describe, expect, it, vi } from 'vitest';
import { setMarkdown } from './setMarkdown.ts';

describe('util: setMarkdown', () => {
  it('should report no change, and leave none to undo', async () => {
    const editor = await createEmptyRichTextEditor();
    const onUpdate = vi.fn();
    editor.on('update', onUpdate);

    setMarkdown(editor, 'so **good**');
    editor.commands.undo();

    expect(editor.getMarkdown()).toBe('so **good**');
    expect(onUpdate).not.toHaveBeenCalled();
  });
});
