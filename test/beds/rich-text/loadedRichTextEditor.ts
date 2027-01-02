import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { screen, waitFor } from '@testing-library/svelte';
import type { Editor } from '@tiptap/core';
import { onTestFinished } from 'vitest';

type EditedElement = HTMLElement & { editor?: Editor };

// jsdom gives a range no boxes, and the editor scrolls to its caret.
function stubRangeRects() {
  const { getClientRects, getBoundingClientRect } = Range.prototype;
  Range.prototype.getClientRects = () =>
    Object.assign([new DOMRect()], { item: () => new DOMRect() });
  Range.prototype.getBoundingClientRect = () => new DOMRect();
  onTestFinished(() => {
    Range.prototype.getClientRects = getClientRects;
    Range.prototype.getBoundingClientRect = getBoundingClientRect;
  });
}

// Resolves once the one rich text field on the page answers, its focus on opening settled.
export async function loadedRichTextEditor(): Promise<Editor> {
  stubRangeRects();

  return await waitFor(() => {
    const { editor }: EditedElement = screen.getByRole('textbox');
    const loaded = assertDefined(editor, 'The field holds no editor yet.');
    if (!loaded.isInitialized) throw new Error('The editor is not up yet.');

    return loaded;
  });
}
