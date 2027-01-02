import { COMMENTS_URL } from '#mocks/data/comments/COMMENTS_URL.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';
import { answerNewComment } from './answerNewComment.ts';
import { draftComment } from './draftComment.ts';
import { sendComment } from './sendComment.ts';

// Posts a comment through Add comment; resolves with the sent bodies once the form has closed.
export async function postNewComment(
  id: number,
): Promise<ReadonlyArray<unknown>> {
  const bodies = recordBodies(COMMENTS_URL, {
    answer: answerNewComment({ id, variant: 'own' }),
  });
  await draftComment(
    await waitForEnabled(screen.getByRole('button', { name: 'Add comment' })),
  );
  await sendComment();
  await waitFor(() => expect(screen.queryByRole('form')).toBeNull());

  return bodies;
}
