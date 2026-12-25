<script lang="ts" generics="T">
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import { isBoxStatus } from '$lib/components/feedback/isBoxStatus.ts';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import PosterGrid from '$lib/components/media/PosterGrid.svelte';
  import { createCellRetention } from '$lib/components/menus/createCellRetention.svelte.ts';
  import PrevNextNav from '$lib/components/pagination/PrevNextNav.svelte';
  import type { FrameGridProps } from './FrameGridProps.ts';

  const { status, emptyText, steps, ...grid }: FrameGridProps<T> = $props();

  let body: HTMLElement | undefined = $state();

  // A hide that empties one page leaves the others to reach.
  const emptySteps = $derived(
    status.kind === 'empty' && (steps?.prev.href || steps?.next.href)
      ? steps
      : undefined,
  );

  // The cards are drawn from the status, so each new status is an update.
  const track = createCellRetention({
    body: () => body,
    update: () => status,
  });
</script>

{#snippet trailing()}
  {#if steps}<PrevNextNav {...steps} />{/if}
{/snippet}

<div
  class="trakt-frame-grid"
  class:is-state={isBoxStatus(status)}
  bind:this={body}
  {@attach track}
>
  <div class="frame-grid-content">
    <StatusFrame {status} hasSpinner={false} fallback={body}>
      {#snippet empty()}
        <EmptyState>{emptyText}</EmptyState>
      {/snippet}
      {#snippet children(items)}
        <PosterGrid
          {...grid}
          {items}
          variant="frame"
          trailing={steps ? trailing : undefined}
        />
      {/snippet}
    </StatusFrame>
  </div>
  {#if emptySteps}<PrevNextNav {...emptySteps} />{/if}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // The caller may set a margin around the empty and error boxes with `--frame-grid-state-margin`.
  .trakt-frame-grid {
    @include fallback-focus-target;

    &.is-state .frame-grid-content {
      margin: var(--frame-grid-state-margin, var(--ni-0));
    }
  }
</style>
