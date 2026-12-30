<script lang="ts" generics="T">
  import StatusBody from './_internal/StatusBody.svelte';
  import PendingSpinner from './PendingSpinner.svelte';
  import type { StatusFrameProps } from './StatusFrameProps.ts';

  const {
    status,
    empty,
    children,
    describedBy,
    hasSpinner = true,
    hasMargin = false,
    fallback,
  }: StatusFrameProps<T> = $props();

  let frame: HTMLElement | undefined = $state();
</script>

{#snippet spinner()}
  <div class="status-frame-pending"><PendingSpinner /></div>
{/snippet}

<div
  class="trakt-status-frame"
  class:has-margin={hasMargin && status.kind !== 'ready'}
  aria-busy={status.kind === 'loading'}
  bind:this={frame}
>
  <StatusBody
    {status}
    {empty}
    {children}
    {describedBy}
    fallback={fallback ?? frame}
    pending={hasSpinner ? spinner : undefined}
  />
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-status-frame {
    @include fallback-focus-target;

    // The content brings its own gaps; a state stands in for it, so it takes this one.
    &.has-margin {
      margin-block: var(--ni-20);
    }

    .status-frame-pending {
      --pending-spinner-size: var(--icon-size-heading);
      --pending-spinner-stroke: var(--icon-stroke-chrome);
    }
  }
</style>
