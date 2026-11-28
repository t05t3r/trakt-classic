<script
  lang="ts"
  generics="V extends Readonly<{ page: number }>, R extends ListItemsSectionReading<unknown>"
>
  import type { ListItemsSectionReading } from '$lib/sections/lists/ListItemsSectionProps.ts';
  import { holdShownReading, type ShownReading } from './holdShownReading.ts';
  import type { ReadingHoldProps } from './ReadingHoldProps.ts';

  const { read, values, key, children }: ReadingHoldProps<V, R> = $props();

  // Plain, not state: each derivation holds against what the one before showed.
  let shown: ShownReading<V, R> | undefined;

  const held = $derived.by(() => {
    const next = holdShownReading(shown, { read, values, key });
    shown = next.shown;
    return next;
  });
</script>

{@render children(held)}
