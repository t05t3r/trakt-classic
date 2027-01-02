import type { ResolvedPathname } from '$app/types';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { PeopleGroup } from '#lib/features/summary/PeopleGroup.ts';
import type { PersonOrigin } from '#lib/requests/models/PersonOrigin.ts';

export type PeopleBlockProps = {
  status: SectionStatus<ReadonlyArray<PeopleGroup>>;
  // The title the links to its people start from.
  origin: PersonOrigin;
  // The page of all the title's people, at a Department off the default.
  urlOf: (department?: string) => ResolvedPathname;
};
