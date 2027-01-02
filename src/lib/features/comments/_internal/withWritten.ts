import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type { Paginatable } from '#lib/requests/models/Paginatable.ts';
import type { WrittenOver } from './writtenComments.ts';

/** A page of comments with the viewer's own just written, its count raised with them. */
export function withWritten(
  { entries, page }: Paginatable<MediaComment>,
  { first, last }: WrittenOver,
): Paginatable<MediaComment> {
  const isMissing = ({ id }: MediaComment) => !entries.some((entry) => entry.id === id);
  const added = [...first, ...last].filter(isMissing).length;

  return {
    entries: [
      ...first,
      ...entries.filter(({ id }) => !first.some((own) => own.id === id)),
      ...last.filter(isMissing),
    ],
    page:
      page.type === 'paginated' && page.itemCount !== undefined
        ? { ...page, itemCount: page.itemCount + added }
        : page,
  };
}
