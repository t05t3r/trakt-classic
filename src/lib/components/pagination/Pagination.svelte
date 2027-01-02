<script lang="ts">
  import * as m from '#lib/features/i18n/messages.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { useMedia } from '#lib/stores/css/useMedia.ts';
  import { toHrefKeepingSearch } from '#lib/utils/url/toHrefKeepingSearch.ts';
  import { toPageSearch } from '#lib/utils/url/toPageSearch.ts';
  import type { Icon } from '@tabler/icons-svelte';
  import IconArrowLeft from '@tabler/icons-svelte/icons/arrow-left';
  import IconArrowRight from '@tabler/icons-svelte/icons/arrow-right';
  import IconDots from '@tabler/icons-svelte/icons/dots';
  import PaginationStep from './_internal/PaginationStep.svelte';
  import { paginationWindow } from './_internal/paginationWindow.ts';
  import type { PaginationProps } from './PaginationProps.ts';

  type PaginationEnd = 'previous' | 'next';

  const ENDS: Readonly<
    Record<PaginationEnd, Readonly<{ label: () => string; icon: Icon }>>
  > = {
    previous: { label: m.button_label_previous_page, icon: IconArrowLeft },
    next: { label: m.button_label_next_page, icon: IconArrowRight },
  };

  // The arrows open the neighbours the narrow window drops.
  const WINDOWS = {
    narrow: { reach: 0, edges: 1 },
    wide: { reach: 2, edges: 2 },
  };

  const {
    current,
    total,
    url,
    label = m.label_pagination_navigation(),
  }: PaginationProps = $props();

  const isNarrow = useMedia(WELL_KNOWN_MEDIA_QUERY.tabletSmallAndBelow);
  const shown = $derived(
    paginationWindow({
      current,
      count: total,
      ...($isNarrow ? WINDOWS.narrow : WINDOWS.wide),
    }),
  );
  const previous = $derived(shown.current > 1 ? shown.current - 1 : null);
  const next = $derived(shown.current < total ? shown.current + 1 : null);

  const hrefTo = (target: number) =>
    toHrefKeepingSearch({
      url,
      path: url.pathname,
      params: toPageSearch(target),
    });
</script>

{#snippet end(direction: PaginationEnd, target: number | null)}
  {const { label, icon: Arrow } = $derived(ENDS[direction])}
  <PaginationStep
    href={target === null ? null : hrefTo(target)}
    class="pagination-entry pagination-arrow"
    label={label()}
  >
    <Arrow class="pagination-icon trakt-icon-directional" aria-hidden="true" />
  </PaginationStep>
{/snippet}

{#if total > 1}
  <nav class="trakt-pagination" aria-label={label}>
    <ul class="pagination-list" role="list">
      <li class="pagination-item">{@render end('previous', previous)}</li>
      {#each shown.slots as slot (slot.key)}
        {#if slot.kind === 'page'}
          <li class="pagination-item">
            <a
              class="pagination-entry"
              // oxvelte-disable-next-line svelte/no-navigation-without-resolve -- built from the page's own URL
              href={hrefTo(slot.page)}
              aria-current={slot.page === shown.current ? 'page' : undefined}
            >
              {slot.page}
            </a>
          </li>
        {:else}
          <li class="pagination-item" aria-hidden="true">
            <span class="pagination-entry">
              <IconDots class="pagination-icon" />
            </span>
          </li>
        {/if}
      {/each}
      <li class="pagination-item">{@render end('next', next)}</li>
    </ul>
  </nav>
{/if}

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-pagination {
    .pagination-list {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .pagination-item {
      display: flex;
    }

    // Every entry takes the row's height, so an arrow centres on the digits.
    :global(.pagination-entry) {
      display: flex;
      align-items: center;
      box-sizing: border-box;
      height: var(--control-height);
      padding-inline: var(--ni-12);
      border-radius: var(--border-radius-l);
      color: var(--color-text-primary);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-pagination);
      font-weight: var(--font-weight-heading-light);
      line-height: var(--line-height-text);
    }

    :global(.pagination-arrow) {
      justify-content: center;
      width: var(--control-height);
      padding-inline: var(--ni-0);
    }

    // The dots and an arrow to nowhere have no `href`, so they take no hover.
    :global(.pagination-entry[href]) {
      @include tinted-link-style;
      // The current page's fill fades too.
      @include control-fade;
    }

    .pagination-entry[aria-current='page'] {
      background: var(--color-accent);
      font-weight: var(--font-weight-heading-heavy);
    }

    :global(.pagination-entry[aria-disabled='true']) {
      cursor: not-allowed;
    }

    @include for-mouse {
      .pagination-entry[aria-current='page']:hover {
        background: var(--color-accent-hover);
        color: var(--color-text-primary);
      }
    }

    :global(.pagination-icon) {
      @include control-glyph;

      display: block;
    }
  }
</style>
