import { COMMENT_DRAFT } from '$mocks/data/comments/COMMENT_DRAFT.ts';
import { loadedRichTextEditor } from '$test/beds/rich-text/loadedRichTextEditor.ts';
import { userEvent } from '@testing-library/user-event';

// Opens a comment's form with its button and types enough to send, a draft to lose.
export async function draftComment(opener: HTMLElement): Promise<void> {
  await userEvent.click(opener);
  const editor = await loadedRichTextEditor();
  editor.commands.insertContent(COMMENT_DRAFT);
}
