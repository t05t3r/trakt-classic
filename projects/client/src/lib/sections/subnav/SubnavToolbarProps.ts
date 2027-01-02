import type { Snippet } from 'svelte';
import type { OptionsRowProps } from './OptionsRowProps.ts';
import type { ToolbarHost } from './ToolbarHost.ts';

export type SubnavToolbarProps<S> =
  & Pick<OptionsRowProps, 'start' | 'pinned' | 'options' | 'end'>
  & {
    // Phones only by default.
    foldAt?: OptionsRowProps['foldAt'];
    host?: ToolbarHost;
    // Every figure the stats show, undefined until all are known, so the stats appear at once.
    figures?: S;
    stats?: Snippet<[S]>;
  };
