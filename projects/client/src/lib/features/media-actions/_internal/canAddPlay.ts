import { hasAirDatePassed } from './hasAirDatePassed.ts';
import { airedEpisodesOf } from '../airedEpisodesOf.ts';
import type { AirableTarget } from '../hasTargetAired.ts';

// A show or season with no aired episode has nothing to mark watched, whatever its air date.
export function canAddPlay(target: AirableTarget): boolean {
  if (target.type === 'show' || target.type === 'season') {
    return airedEpisodesOf(target) !== 0;
  }

  return hasAirDatePassed(target);
}
