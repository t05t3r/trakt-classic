import { goto } from '$app/navigation';
import { page } from '$app/state';
import { queueNavigation } from '$lib/features/view-params/queueNavigation.svelte.ts';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import {
  type SearchParamWrite,
  withSearchParams,
} from '$lib/utils/url/withSearchParams.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

type ViewParamValuesSpec =
  | ReadonlyArray<string>
  | ((value: string) => boolean);

type ViewParamSpec = Readonly<
  Record<string, { values: ViewParamValuesSpec; fallback: string | null }>
>;

// A predicate names no values, so its key reads as any string.
type ViewParamValues<S extends ViewParamSpec> = {
  readonly [K in keyof S]: S[K]['values'] extends ReadonlyArray<infer V>
    ? V | S[K]['fallback']
    : string | null;
};

type FallbackSpec = Readonly<Record<string, { fallback: string | null }>>;

type ViewParamPatch = Readonly<Record<string, string | null | undefined>>;

// `made` holds the values at the call, so an update can leave a value the URL moved since.
type ViewParamUpdate<S extends ViewParamSpec> =
  | Partial<Record<keyof S, string | null>>
  | ((
    values: ViewParamValues<S>,
    made: ViewParamValues<S>,
  ) => Partial<Record<keyof S, string | null>>);

function accepts(values: ViewParamValuesSpec, value: string): boolean {
  return typeof values === 'function' ? values(value) : values.includes(value);
}

function readValues<S extends ViewParamSpec>(
  spec: S,
  url: URL,
): ViewParamValues<S> {
  return Object.fromEntries(
    Object.entries(spec).map(([key, { values, fallback }]) => {
      const value = url.searchParams.get(key);
      return [key, value !== null && accepts(values, value) ? value : fallback];
    }),
  ) as ViewParamValues<S>;
}

const REPLACE = { replaceState: true, noScroll: true, keepFocus: true };

// Built when its replace runs, so an updater reads the values earlier sets leave.
type PendingWrite = Readonly<{
  pathname: string;
  writeAt: (url: URL) => SearchParamWrite;
  // Keeps the history entry's state, which a replace drops.
  keepsState: boolean;
}>;

// page.url changes only once a replace lands, so sets made meanwhile wait.
let pending: PendingWrite | undefined;
let pendingReplace: Promise<void> = Promise.resolve();

// Only the keys a set gave, each fallback as null, so a merge needs no spec.
function toParamWrite(
  { spec, patch }: { spec: FallbackSpec; patch: ViewParamPatch },
): SearchParamWrite {
  return Object.fromEntries(
    Object.entries(patch).flatMap(([key, value]) => {
      if (value === undefined) return [];
      return [[key, value === spec[key]?.fallback ? null : value]];
    }),
  );
}

// A null write removes its key, which searchParams then reads as null.
function holdsWrite(
  { url, write }: { url: URL; write: SearchParamWrite },
): boolean {
  return Object.entries(write).every(([key, value]) =>
    url.searchParams.get(key) === value
  );
}

function replacePending(): Promise<void> | undefined {
  const next = pending;
  pending = undefined;
  // A late replace would land on another page.
  if (!next || next.pathname !== page.url.pathname) return;
  const write = next.writeAt(page.url);
  if (holdsWrite({ url: page.url, write })) return;

  return goto(
    // oxvelte-disable-next-line svelte/no-navigation-without-resolve -- a copy of page.url is resolved
    withSearchParams({ url: page.url, params: write }),
    next.keepsState ? { ...REPLACE, state: page.state } : REPLACE,
  );
}

function afterWrite(first: PendingWrite, second: PendingWrite): PendingWrite {
  return {
    pathname: second.pathname,
    writeAt: (url) => {
      const write = first.writeAt(url);
      return {
        ...write,
        ...second.writeAt(withSearchParams({ url, params: write })),
      };
    },
    // One replace has one state, so a write that drops it wins.
    keepsState: first.keepsState && second.keepsState,
  };
}

export function useViewParam<S extends ViewParamSpec>(
  spec: S,
  { keepsState = false }: { keepsState?: boolean } = {},
): {
  values: Observable<ViewParamValues<S>>;
  set(update: ViewParamUpdate<S>): Promise<void>;
} {
  return {
    values: fromRune(() => page.url).pipe(
      map((url) => readValues(spec, url)),
      distinctUntilChanged(isShallowEqual),
    ),
    set: (update) => {
      const { pathname } = page.url;
      const made = readValues(spec, page.url);
      const next: PendingWrite = {
        pathname,
        writeAt: (url) =>
          toParamWrite({
            spec,
            patch: typeof update === 'function'
              ? update(readValues(spec, url), made)
              : update,
          }),
        keepsState,
      };
      const waiting = pending;
      pending = waiting?.pathname === pathname
        ? afterWrite(waiting, next)
        : next;
      // Merged into the waiting write, so a burst costs one replace.
      if (waiting) return pendingReplace;

      pendingReplace = queueNavigation(replacePending);
      return pendingReplace;
    },
  };
}
