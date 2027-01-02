import type { ResolvedPathname } from '$app/types';
import type { Icon } from '@tabler/icons-svelte';

export type ListMenuRowProps = {
  name: string;
  icon: Icon;
  // The List's own page, which the arrow opens.
  href: ResolvedPathname;
  // Undefined while its store reads, so a click is ignored; null once that read failed, unless what it read lists the title.
  isOn: boolean | null | undefined;
  add: () => void;
  remove: () => void;
};
