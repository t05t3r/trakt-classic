import { createRichTextEditor } from '#lib/components/rich-text/_internal/createRichTextEditor.ts';
import { NOOP_FN } from '#lib/utils/NOOP_FN.ts';
import type { Editor } from '@tiptap/core';
import { onTestFinished } from 'vitest';

// The editor by itself, outside its frame.
export async function createEmptyRichTextEditor(): Promise<Editor> {
  const editor = await createRichTextEditor({
    element: document.createElement('div'),
    placeholder: '',
    label: '',
    shouldFocus: () => false,
    onUpdate: NOOP_FN,
    onTransaction: NOOP_FN,
  });
  onTestFinished(() => editor.destroy());

  return editor;
}
