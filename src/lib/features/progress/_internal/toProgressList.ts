import type { ProgressListFilter } from '$lib/features/lists/ProgressListFilter.ts';
import { isPositiveIntegerText } from '$lib/utils/number/isPositiveIntegerText.ts';
import { isTraktSlug } from '$lib/utils/url/isTraktSlug.ts';
import { SIGNED_IN_ALIAS } from '$lib/utils/url/SIGNED_IN_ALIAS.ts';

const BUILT_INS: ReadonlyMap<string, ProgressListFilter> = new Map([
  [`${SIGNED_IN_ALIAS}/watchlist`, 'watchlist'],
  [`${SIGNED_IN_ALIAS}/favorites`, 'favorites'],
]);

export function toProgressList(text: string): ProgressListFilter | null {
  const builtIn = BUILT_INS.get(text);
  if (builtIn) return builtIn;
  if (isPositiveIntegerText(text)) {
    return { kind: 'official', id: Number(text) };
  }

  const [user = '', id = '', ...rest] = text.split('/');
  if (rest.length > 0) return null;
  if (!isTraktSlug(user) || !isPositiveIntegerText(id)) return null;

  return { kind: 'personal', user, slug: id };
}
