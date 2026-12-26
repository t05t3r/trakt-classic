import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';

type RepagingChange = Readonly<{
  change: string;
  search: string;
  to: EyeStates;
  next: string;
}>;

// Changes of the eye on page 3, for a page whose every Hide changes the rows a page holds.
export const REPAGING_CHANGES: ReadonlyArray<RepagingChange> = [
  {
    change: 'a Hide turned on',
    search: '?page=3&fade=watched',
    to: { watched: 'hide', dropped: 'hide' },
    next: '?hide=watched,dropped',
  },
  {
    change: 'a Hide turned off',
    search: '?page=3&hide=watched',
    to: { watched: undefined },
    next: '',
  },
  {
    change: 'another state hidden',
    search: '?page=3&hide=watched',
    to: { rated: 'hide' },
    next: '?hide=watched,rated',
  },
  {
    change: 'only a Fade changed',
    search: '?page=3&hide=watched',
    to: { dropped: 'fade' },
    next: '?page=3&hide=watched&fade=dropped',
  },
];
