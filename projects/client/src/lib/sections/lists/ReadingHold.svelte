<script lang="ts" generics="V, R, H">
  import type { ReadingHoldProps } from './ReadingHoldProps.ts';

  const { live, values, key, hold, children }: ReadingHoldProps<V, R, H> =
    $props();

  // Plain, not state: each derivation holds against what the one before gave.
  let before: H | undefined;

  const held = $derived.by(() => {
    before = hold(before, { live, values, key });
    return before;
  });
</script>

{@render children(held)}
