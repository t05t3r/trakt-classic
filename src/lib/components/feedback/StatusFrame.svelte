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
  <PendingSpinner />
{/snippet}

<div
  class={[
    'trakt-status-frame',
    { 'has-margin': hasMargin && status.kind !== 'ready' },
  ]}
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
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-status-frame {
    @include no-focus-ring;

    // The content brings its own gaps; a state stands in for it, so it takes this one.
    &.has-margin {
      margin-block: var(--ni-20);
    }
  }
</style>
