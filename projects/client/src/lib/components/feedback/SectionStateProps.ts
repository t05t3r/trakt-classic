import type { SectionHeaderProps } from '$lib/components/headers/SectionHeaderProps.ts';
import type { Snippet } from 'svelte';
import type { NeverEmptyStatus, SectionStatus } from './SectionStatus.ts';

type SectionStateContent<T> =
  | { status: SectionStatus<T>; emptyText: string }
  | {
    status: NeverEmptyStatus<T>;
    emptyText?: never;
  };

export type SectionStateProps<T> =
  & {
    // Its `loading` spins the header while a part of the content loads, the section ready.
    header: Omit<SectionHeaderProps, 'titleId'>;
    // Rendered before the header, in its row.
    lead?: Snippet;
    // Names the section in place of its title, for a title that does not name the whole section.
    label?: string;
    // Takes the title's id too, for a retry of its own that the title describes.
    children?: Snippet<[data: T, titleId: string]>;
  }
  & SectionStateContent<T>;
