import { fixNow } from '$test/beds/date/fixNow.ts';
import { PAST_INVALIDATION_AGE } from '$test/beds/query/PAST_INVALIDATION_AGE.ts';

// Moves the clock only, so loaded query data reads `age` old and no timer fires.
export function ageLoadedData(age: number = PAST_INVALIDATION_AGE): void {
  fixNow(new Date(Date.now() + age));
}
