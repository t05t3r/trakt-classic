import { replyCounts } from '$lib/features/comments/_internal/replyCounts.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { useRemoveById } from '$test/beds/comments/useRemoveById.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { map } from 'rxjs';

type Parent = Pick<MediaComment, 'id' | 'replyCount'>;

const PARENT: Parent = { ...mediaComment({ id: 1 }), replyCount: 2 };

const figure$ = ({ id, replyCount }: Parent) =>
  replyCounts.shownOf$.pipe(map((shownOf) => shownOf(id, replyCount)));

// `remove` deletes a reply of comment 1, read with two; `figures` records its figure at every step.
// `showParent` puts another read or comment in its place; `figuresOf` records any figure's changes.
export async function renderReplyDelete() {
  let parent = PARENT;
  const { remove } = await renderStore(() => ({
    remove: useRemoveById({ parent: () => parent }),
  }));

  return {
    remove: () => remove(2),
    showParent: (next: Parent) => {
      parent = next;
    },
    figures: collectStates(figure$(PARENT)),
    figuresOf: (parent: Parent) => collectDistinctStates(figure$(parent)),
  };
}
