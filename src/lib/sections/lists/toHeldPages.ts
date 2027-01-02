import type { HeldReading } from '$lib/sections/lists/holdShownReading.ts';
import type { ListItemsSectionReading } from '$lib/sections/lists/ListItemsSectionProps.ts';

type Reading = ListItemsSectionReading<unknown>;

// The rows shown keep their pagers, even where the read on its way may change them.
export function toHeldPages(
  { section, shown }: Pick<HeldReading<unknown, Reading>, 'section' | 'shown'>,
): Reading['pages'] | undefined {
  if (section?.status.kind !== 'ready') return undefined;

  const { current, total } = section.pages;
  return { current, total: total ?? shown.reading?.pages.total };
}
