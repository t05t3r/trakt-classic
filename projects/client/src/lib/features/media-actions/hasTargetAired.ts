import type { QuickActionsTarget } from './components/QuickActionsProps.ts';
import { canAddPlay } from './_internal/canAddPlay.ts';
import { hasAirDatePassed } from './_internal/hasAirDatePassed.ts';

type ShowTarget = Extract<QuickActionsTarget, { type: 'show' }>;
type SeasonTarget = Extract<QuickActionsTarget, { type: 'season' }>;

export type AirableTarget =
  | Pick<
    Exclude<QuickActionsTarget, ShowTarget | SeasonTarget>,
    'type' | 'airDate'
  >
  | Pick<ShowTarget, 'type' | 'airDate'> & {
    episode: Pick<ShowTarget['episode'], 'count'>;
  }
  | Pick<SeasonTarget, 'type' | 'airDate'> & {
    episodes: Pick<SeasonTarget['episodes'], 'aired'>;
  };

export function hasTargetAired(target: AirableTarget): boolean {
  return hasAirDatePassed(target) && canAddPlay(target);
}
