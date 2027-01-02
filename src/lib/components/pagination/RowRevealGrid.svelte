<script lang="ts" generics="T">
  import LoadMore from './LoadMore.svelte';
  import RowRevealCells from './RowRevealCells.svelte';
  import { rowRevealSteps } from './rowRevealSteps.ts';
  import type { RowRevealGridProps } from './_internal/RowRevealGridProps.ts';

  let {
    items,
    key,
    columns,
    rowMax,
    rowCount = $bindable(),
    item,
    variant,
  }: RowRevealGridProps<T> = $props();
</script>

<div class="trakt-row-reveal-grid" data-variant={variant}>
  <!-- Phones reflow the desktop count of items into fewer columns. -->
  <RowRevealCells
    {items}
    {key}
    {columns}
    {rowMax}
    {item}
    {variant}
    rowColumns={{ ...columns, mobile: columns.desktop }}
    bind:rowCount
  >
    {#snippet trailing(reveal)}
      <div class="row-reveal-foot">
        <LoadMore
          {...rowRevealSteps({
            reveal,
            setRowCount: (count) => {
              rowCount = count;
            },
          })}
        />
      </div>
    {/snippet}
  </RowRevealCells>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-row-reveal-grid {
    // Centres the buttons, which sit out of flow.
    position: relative;

    // Padding, not a margin: the out-of-flow buttons below would let a margin collapse.
    &[data-variant='posters'] .row-reveal-foot {
      padding-block-start: var(--gap-l);
    }

    &[data-variant='fanart'] {
      @include for-mobile {
        --load-more-overhang: var(--ni-14);
      }
    }
  }
</style>
