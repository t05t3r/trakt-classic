import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { screen, waitFor } from '@testing-library/svelte';
import type { Editor } from '@tiptap/core';
import { stubRangeRects } from './stubRangeRects.ts';

type EditedElement = HTMLElement & { editor?: Editor };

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
