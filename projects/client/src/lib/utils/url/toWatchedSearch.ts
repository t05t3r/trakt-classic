import {
  EYE_STATES,
  type EyeState,
  type EyeStates,
} from '$lib/features/filters/EYE_STATES.ts';
import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { HIDE_WATCHED } from './HIDE_WATCHED.ts';
import type { SearchParamWrite } from './withSearchParams.ts';

export type HideParam = Readonly<{ param: string; value: string }>;

// Hiding first, since it wins over fading in a URL that asks for both.
const MODES = ['hide', 'fade'] as const;

type ToParamParams = { state: EyeState; mode: WatchedFilter; hide: HideParam };

function toParam({ state, mode, hide }: ToParamParams): HideParam {
  return mode === 'hide' && state === 'watched'
    ? hide
    : { param: mode, value: state };
}

// Each param is written, null clearing it, so the states replace the ones before.
export function toWatchedSearch(
  states: EyeStates,
  hide: HideParam = HIDE_WATCHED,
): SearchParamWrite {
  const written = EYE_STATES.flatMap((state) => {
    const mode = states[state];
    return mode ? [toParam({ state, mode, hide })] : [];
  });
  const valuesOf = (param: string) =>
    written.filter((each) => each.param === param).map(({ value }) => value)
      .join(',') || null;

  return Object.fromEntries(
    ['fade', 'hide', hide.param].map((param) => [param, valuesOf(param)]),
  );
}

export function toEyeStates(
  params: Readonly<Record<string, string | null>>,
  hide: HideParam = HIDE_WATCHED,
): EyeStates {
  return Object.fromEntries(
    EYE_STATES.flatMap((state) => {
      const mode = MODES.find((each) => {
        const { param, value } = toParam({ state, mode: each, hide });
        return params[param]?.split(',').includes(value);
      });
      return mode ? [[state, mode]] : [];
    }),
  );
}
