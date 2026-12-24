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
    fallback,
  }: StatusFrameProps<T> = $props();

  let frame: HTMLElement | undefined = $state();
</script>

{#snippet spinner()}
  <div class="status-frame-pending"><PendingSpinner /></div>
{/snippet}

<div
  class="trakt-status-frame"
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

  // The caller may set the spinner's gap above with `--status-frame-pending-offset`.
  .trakt-status-frame {
    @include fallback-focus-target;

    .status-frame-pending {
      --pending-spinner-size: var(--icon-size-heading);
      --pending-spinner-stroke: var(--icon-stroke-chrome);

      margin-block-start: var(--status-frame-pending-offset, var(--ni-0));
    }
  }
</style>
