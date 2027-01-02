import { ACTING } from '#lib/features/people/departments.ts';
import type { CreditOrigin } from '#lib/requests/models/CreditOrigin.ts';
import type { PersonOrigin } from '#lib/requests/models/PersonOrigin.ts';
import type { PeopleGroup } from './PeopleGroup.ts';

type CreditOriginParams = {
  origin: PersonOrigin;
  group: PeopleGroup;
};

// A person's page knows no cast groups, only Acting.
export const toCreditOrigin = (
  { origin, group }: CreditOriginParams,
): CreditOrigin => ({
  ...origin,
  department: group.kind === 'cast' ? ACTING : group.value,
});
