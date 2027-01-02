import { goto } from '$app/navigation';
import { safeLocalStorage } from '#lib/utils/storage/safeLocalStorage.ts';
import { COMMENT_DRAFT } from '#mocks/data/comments/COMMENT_DRAFT.ts';
import { COMMENT_LANGUAGE_STORAGE_KEY } from '#mocks/data/comments/COMMENT_LANGUAGE_STORAGE_KEY.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { answerDialog } from '#test/beds/dialogs/answerDialog.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import { commentBodies } from './commentBodies.ts';
import { draftComment } from './draftComment.ts';

type PicksOverFormParams = {
  // Each choice that changes the comments on screen, and the address it writes.
  picks: ReadonlyArray<{
    name: string;
    choose: () => Promise<void>;
    url: string;
  }>;
  // Draws Add comment over the one comment that every pick is served.
  render: () => Promise<{ waitForLateRequests: () => Promise<void> }>;
};

export function describePicksOverForm(
  { picks, render }: PicksOverFormParams,
): void {
  it.each(picks)(
    "should ask before $name takes a card's draft, and write nothing until then",
    async ({ choose, url }) => {
      await render();
      await draftComment(
        await waitForEnabled(
          await screen.findByRole('button', { name: 'Reply' }),
        ),
      );

      await choose();
      await answerDialog('Discard your changes?', 'Keep writing');
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
      expect(safeLocalStorage.getItem(COMMENT_LANGUAGE_STORAGE_KEY))
        .toBeFalsy();
      expect(screen.getByRole('form')).toBeVisible();

      await choose();
      await answerDialog('Discard your changes?', 'Discard');

      await waitFor(() => expect(lastReplace()).toBe(url));
      expect(screen.queryByRole('form')).toBeNull();
    },
  );

  it.each(picks)(
    "should keep a new comment's form through $name, asking nothing",
    async ({ choose, url }) => {
      const { waitForLateRequests } = await render();
      await waitFor(() => expect(commentBodies()).toHaveLength(1));
      await draftComment(
        await waitForEnabled(
          screen.getByRole('button', { name: 'Add comment' }),
        ),
      );
      const form = screen.getByRole('form');

      await choose();
      await waitFor(() => expect(lastReplace()).toBe(url));
      await waitForLateRequests();

      await waitFor(() => expect(commentBodies()).toHaveLength(1));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(form).toBeInTheDocument();
      expect(form).toHaveTextContent(COMMENT_DRAFT);
    },
  );
}
