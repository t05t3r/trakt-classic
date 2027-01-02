import { map, type Observable, withLatestFrom } from 'rxjs';
import { pendingOverrides } from '../_internal/pendingOverrides.ts';

type IsComment = Observable<(id: number) => boolean>;

/**
 * The comments the viewer has deleted this session: one is leaving from the
 * press until Trakt answers, and deleted once Trakt has accepted.
 */
export function useDeletedComments(): {
  isLeaving: IsComment;
  isDeleted: IsComment;
} {
  const inFlight = pendingOverrides
    .inFlightOf$('deleteComment')
    .pipe(map((keys) => new Set(keys.map(({ targetKey }) => targetKey))));

  const isLeaving = inFlight.pipe(map((leaving) => (id: number) => leaving.has(`${id}`)));

  // Emits with `inFlight` alone, whose every change reads the values of the same moment.
  const isDeleted = inFlight.pipe(
    withLatestFrom(pendingOverrides.valuesOf$('deleteComment')),
    map(
      ([leaving, valueOf]) =>
        (id: number) =>
          valueOf(`${id}`) === true && !leaving.has(`${id}`),
    ),
  );

  return { isLeaving, isDeleted };
}
