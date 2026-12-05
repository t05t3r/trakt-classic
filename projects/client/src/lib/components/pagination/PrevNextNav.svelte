<script lang="ts">
  import { resolve } from '$app/paths';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconArrowLeft from '@tabler/icons-svelte/icons/arrow-left';
  import IconArrowRight from '@tabler/icons-svelte/icons/arrow-right';
  import PaginationStep from './_internal/PaginationStep.svelte';
  import type { PrevNextNavProps } from './PrevNextNavProps.ts';
  import type { StepLink } from './StepLink.ts';

  const { prev, next }: PrevNextNavProps = $props();

  const hrefOf = (step: StepLink) =>
    step.href === null ? null : resolve(step.href);
</script>

<nav class="trakt-prev-next-nav" aria-label={m.label_pagination_navigation()}>
  <PaginationStep href={hrefOf(prev)} class="prev-next-step">
    <IconArrowLeft class="prev-next-icon trakt-icon-directional" aria-hidden="true" />
    {prev.label}
  </PaginationStep>
  <PaginationStep href={hrefOf(next)} class="prev-next-step">
    {next.label}
    <IconArrowRight class="prev-next-icon trakt-icon-directional" aria-hidden="true" />
  </PaginationStep>
</nav>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-prev-next-nav {
    display: flex;
    justify-content: space-between;
    padding: var(--ni-10);

    @include for-desktop-and-below {
      background: var(--color-surface-nav-strip);
    }

    :global(.prev-next-step) {
      display: flex;
      align-items: center;
      gap: var(--ni-5);
      color: var(--color-link);
      text-decoration: none;
    }

    :global(.prev-next-step[aria-disabled='true']) {
      color: var(--color-prev-next-disabled);
      cursor: default;
    }

    @include for-mouse {
      :global(.prev-next-step[href]:hover) {
        text-decoration: underline;
      }
    }

    :global(.prev-next-icon) {
      width: var(--icon-size-pagination);
      height: var(--icon-size-pagination);
      stroke-width: var(--icon-stroke-chrome);
    }
  }
</style>
