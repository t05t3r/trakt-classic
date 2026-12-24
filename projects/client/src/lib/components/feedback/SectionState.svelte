<script lang="ts" generics="T">
  import SectionHeader from '$lib/components/headers/SectionHeader.svelte';
  import StatusBody from './_internal/StatusBody.svelte';
  import EmptyState from './EmptyState.svelte';
  import { isBoxStatus } from './isBoxStatus.ts';
  import type { SectionStateProps } from './SectionStateProps.ts';

  const { header, lead, label, status, emptyText, children: content }:
    SectionStateProps<T> = $props();

  const titleId = $props.id();
  const isLoading = $derived(
    status.kind === 'loading' || header.loading === true,
  );
  // A section's gap fits its ready content; every other state takes the default one.
  const helpTextGap = $derived(
    status.kind === 'ready' ? header.helpTextGap : 'default',
  );

  let section: HTMLElement | undefined = $state();
</script>

<section
  bind:this={section}
  class="trakt-section-state"
  aria-label={label}
  aria-labelledby={label ? undefined : titleId}
  aria-busy={isLoading}
>
  {#snippet sectionHeader()}
    <SectionHeader
      {...header}
      {helpTextGap}
      {titleId}
      loading={isLoading}
    />
  {/snippet}
  {#if lead}
    <div class="section-state-header">
      {@render lead()}
      <div class="section-state-title">
        {@render sectionHeader()}
      </div>
    </div>
  {:else}
    {@render sectionHeader()}
  {/if}
  <div
    class="section-state-body"
    class:is-state={isBoxStatus(status)}
  >
    <StatusBody {status} fallback={section} describedBy={titleId}>
      {#snippet empty()}
        <EmptyState>{emptyText}</EmptyState>
      {/snippet}
      {#snippet children(data)}
        {@render content?.(data, titleId)}
      {/snippet}
    </StatusBody>
  </div>
</section>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-section-state {
    @include fallback-focus-target;

    .section-state-header {
      display: flex;
    }

    .section-state-title {
      flex: 1;
      min-width: var(--ni-0);
    }

    // A margin, so it merges with that of a heading beside it.
    // The caller may set the one below with `--section-state-margin-end`.
    .section-state-body.is-state {
      margin-block: var(--gap-l) var(--section-state-margin-end, var(--gap-l));
    }
  }
</style>
