import { createEmptyRichTextEditor } from '$test/beds/rich-text/createEmptyRichTextEditor.ts';
import type { Editor } from '@tiptap/core';
import { describe, expect, it } from 'vitest';
import { isolateCursorLine } from './isolateCursorLine.ts';

function toBlocks(created: Editor) {
  return (created.getJSON().content ?? []).map((block) => block.type);
}

describe('util: isolateCursorLine', () => {
  it('should keep earlier lines out of a new bullet list', async () => {
    const created = await createEmptyRichTextEditor();
    created.commands.insertContent('hello');
    created.commands.keyboardShortcut('Shift-Enter');
    created.commands.insertContent('item');

    created.chain().focus().command(isolateCursorLine).toggleBulletList().run();

    expect(toBlocks(created)).toEqual(['paragraph', 'bulletList']);
    expect(created.getMarkdown()).toBe('hello\n\n- item');
  });

  it('should keep later lines out of a new quote', async () => {
    const created = await createEmptyRichTextEditor();
    created.commands.insertContent('quote');
    created.commands.keyboardShortcut('Shift-Enter');
    created.commands.insertContent('after');
    created.commands.setTextSelection(3);

    created.chain().focus().command(isolateCursorLine).toggleBlockquote().run();

    expect(toBlocks(created)).toEqual(['blockquote', 'paragraph']);
  });

  it('should leave paragraphs without line breaks untouched', async () => {
    const created = await createEmptyRichTextEditor();
    created.commands.insertContent('hello');

    created.chain().focus().command(isolateCursorLine).toggleBulletList().run();

    expect(toBlocks(created)).toEqual(['bulletList']);
    expect(created.getMarkdown()).toBe('- hello');
  });
});
