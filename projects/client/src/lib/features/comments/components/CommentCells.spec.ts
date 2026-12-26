import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import CommentCells from './CommentCells.svelte';

const COMMENTS: ReadonlyArray<MediaComment> = [4, 2, 3, 1].map((id) => ({
  ...mediaComment({ id }),
  replyCount: id,
}));

const FACTS: CommentFacts = { isWatched: false, hidesSpoilers: false };

function renderCells(facts = FACTS) {
  renderComponent(CommentCells, { props: { comments: COMMENTS, facts } });

  return within(screen.getByRole('list')).getAllByRole('listitem');
}

describe('component: CommentCells', () => {
  it('should list every comment it is given, in their order', () => {
    const cells = renderCells();

    expect(
      cells.map((cell) =>
        within(cell).getByRole('heading', { level: 3 }).textContent
      ),
    ).toEqual([4, 2, 3, 1].map((id) => expect.stringContaining(`User ${id}`)));
  });

  it('should offer the replies of each comment, collapsed', () => {
    const cells = renderCells();

    expect(
      cells.map((cell) =>
        within(cell).getByRole('button', { expanded: false }).textContent
          ?.trim()
      ),
    ).toEqual(
      [4, 2, 3, 1].map((count) =>
        expect.stringMatching(new RegExp(`^${count}\\s*repl`))
      ),
    );
  });

  it("should hide every comment by the viewer's setting", () => {
    const cells = renderCells({ ...FACTS, hidesSpoilers: true });

    cells.forEach((cell) =>
      expect(within(cell).getByRole('button', { name: 'Reveal Spoilers' }))
        .toBeInTheDocument()
    );
  });
});
