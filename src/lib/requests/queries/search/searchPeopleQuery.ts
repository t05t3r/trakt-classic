import { defineSearchQuery } from '#lib/requests/_internal/defineSearchQuery.ts';
import { mapToPersonSummary } from '#lib/requests/_internal/mapToPersonSummary.ts';
import { PersonSummarySchema } from '#lib/requests/models/PersonSummary.ts';

export const searchPeopleQuery = defineSearchQuery({
  key: 'searchPeople',
  apiType: () => 'person',
  mapHit: ({ person }) => (person ? mapToPersonSummary(person) : undefined),
  entrySchema: PersonSummarySchema,
});
