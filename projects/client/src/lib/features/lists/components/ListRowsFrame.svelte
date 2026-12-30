<script lang="ts">
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import { createCellRetention } from '$lib/components/menus/createCellRetention.svelte.ts';
  import type { ListRowsFrameProps } from './ListRowsFrameProps.ts';

  const {
    status,
    empty: emptyText,
    describedBy,
    hasMargin = true,
    lead,
    row,
  }: ListRowsFrameProps = $props();

  let rows: HTMLElement | undefined = $state();

  const track = createCellRetention({
    cellSelector: () => '.trakt-list-row',
    body: () => rows,
    update: () => status,
  });
</script>

<div class="trakt-list-rows-frame">
  {@render lead?.()}
  <div class="list-rows-status" bind:this={rows} {@attach track}>
    <StatusFrame {status} {describedBy} {hasMargin} hasSpinner={false}>
      {#snippet empty()}
        <EmptyState>
          {#if typeof emptyText === 'string'}
            {emptyText}
          {:else}
            {@render emptyText()}
          {/if}
        </EmptyState>
      {/snippet}
      {#snippet children(lists)}
        {#each lists as list, index (list.id)}
          {@render row(list, index)}
        {/each}
      {/snippet}
    </StatusFrame>
  </div>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-list-rows-frame {
    .list-rows-status {
      @include fallback-focus-target;
    }
  }
</style>
