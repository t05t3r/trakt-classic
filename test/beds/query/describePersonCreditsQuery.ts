import type { PersonCredits } from '#lib/requests/models/PersonCredits.ts';
import { time } from '#lib/utils/timing/time.ts';
import {
  describeExtendedQuery,
  type DescribeExtendedQueryProps,
} from '#test/beds/query/describeExtendedQuery.ts';
import { describe, expect, it } from 'vitest';

export function describePersonCreditsQuery(
  props: Omit<DescribeExtendedQueryProps<PersonCredits>, 'extended'>,
) {
  // The full titles, without images.
  describeExtendedQuery({ ...props, extended: 'full' });

  describe(props.name, () => {
    it('should keep its data fresh for 12 hours', () => {
      expect(props.query().staleTime).toBe(time.hours(12));
    });
  });
}
