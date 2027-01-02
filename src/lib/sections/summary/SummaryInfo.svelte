<script lang="ts">
  import RenderFor from '#lib/guards/RenderFor.svelte';
  import ContainerPage from '#lib/sections/layout/ContainerPage.svelte';
  import { untrack } from 'svelte';
  import type { Attachment } from 'svelte/attachments';
  import { holdHashSection } from './_internal/holdHashSection.ts';
  import SummarySidebar from './_internal/SummarySidebar.svelte';
  import { trackActiveSection } from './_internal/trackActiveSection.ts';
  import type { SummaryInfoProps } from './SummaryInfoProps.ts';

  const {
    art,
    aside,
    intro,
    sections,
    switcher,
    activeId: givenId,
    band,
  }: SummaryInfoProps = $props();

  let infoColumn: HTMLElement | undefined = $state();
  let spiedId: string | undefined = $state();

  const activeId = $derived(givenId ?? spiedId);

  // A count that lands does not restart the tracking; a new or removed section does.
  const sectionIds = $derived(sections.map(({ id }) => id).join(' '));

  const toSectionBlocks = (column: HTMLElement | undefined) => {
    // No sections split to one empty id, which every element without an id would match.
    const ids = sectionIds.split(' ').filter(Boolean);

    return [...(column?.children ?? [])].filter(({ id }) => ids.includes(id));
  };

  // The line a section passes to turn active is where the sidebar sticks.
  const spySections: Attachment<HTMLElement> = (sidebar) => {
    const blocks = toSectionBlocks(infoColumn);

    // A new tracker marks nothing until a section reaches the line.
    spiedId = undefined;

    return trackActiveSection({
      sections: blocks,
      line: () => Number.parseFloat(getComputedStyle(sidebar).top) || 0,
      onChange: (id) => (spiedId = id),
    });
  };

  // Untracked, so a section added later does not scroll the page back to the hash.
  const holdHash: Attachment<HTMLElement> = (column) =>
    holdHashSection({
      sections: untrack(() => toSectionBlocks(column)),
      hash: location.hash,
    });
</script>

<div
  id="info-wrapper"
  class={[
    'trakt-summary-info',
    { 'has-switcher': switcher !== undefined, 'has-band': band !== undefined },
  ]}
>
  {#if switcher}
    {@render switcher()}
  {/if}
  {#if band}
    <div class="info-band">{@render band()}</div>
  {/if}
  <ContainerPage>
    <div class="info-grid" data-layout="grid">
      <RenderFor audience="all" device={['tablet-sm', 'tablet-lg', 'desktop']}>
        <div
          class="info-sidebar"
          data-grid-column
          {@attach givenId === undefined && spySections}
        >
          <SummarySidebar {art} {aside} {sections} {activeId} />
        </div>
      </RenderFor>
      <div
        class="info-column"
        data-grid-column
        bind:this={infoColumn}
        {@attach holdHash}
      >
        {@render intro?.()}
        {#each sections as section (section.id)}
          <section id={section.id} class="info-section">
            {@render section.content()}
          </section>
        {/each}
      </div>
    </div>
  </ContainerPage>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-summary-info {
    background: var(--color-surface);
    color: var(--color-text-primary);

    .info-sidebar {
      position: sticky;
      inset-block-start: var(--summary-sidebar-top);
      z-index: var(--layer-raised);
      grid-row: 1;
      align-self: start;
      margin-block: var(--summary-poster-overlap, var(--sidebar-poster-overlap)) var(--ni-20);
      // RenderFor's wrapper keeps the grid's gutter rule from reaching the sidebar.
      padding-inline: var(--gutter-half);

      @include for-tablet-sm {
        grid-column: 1 / span
          calc(var(--grid-column-count) - var(--summary-info-column-span-tablet));
      }

      @include for-tablet-lg-and-above {
        grid-column: 1 / span
          calc(var(--grid-column-count) - var(--summary-info-column-span-desktop));
      }
    }

    // The column lines up with the hero's title column.
    .info-column {
      grid-row: 1;
      margin-block: var(--ni-20);

      @include for-mobile {
        margin-block-end: var(--summary-column-end-gap, var(--ni-10));
      }

      @include summary-info-column;
    }

    .info-section {
      scroll-margin-block-start: var(--summary-section-scroll-margin);
    }

    &.has-switcher .info-sidebar {
      margin-block-start: var(--sidebar-poster-overlap-switcher);
    }

    &.has-band {
      .info-sidebar {
        margin-block-start: var(--sidebar-poster-overlap-band);
      }

      // Rows, a pager or a state bring their own gap under the band.
      // The section's end margin collapses with a pager's or a state's, so only one shows.
      .info-column {
        margin-block: var(--ni-0);
      }

      .info-section {
        margin-block-end: var(--ni-20);
      }
    }

    // The info column's start in the band's row, which spans the container.
    .info-band {
      // Unset on a phone, as the span is, so the row starts at the band's own start.
      --subnav-row-start: calc(
        (100% + var(--gutter)) *
          (var(--grid-column-count) - var(--info-band-column-span)) /
          var(--grid-column-count)
      );

      @include for-tablet-sm {
        --info-band-column-span: var(--summary-info-column-span-tablet);
      }

      @include for-tablet-lg-and-above {
        --info-band-column-span: var(--summary-info-column-span-desktop);
      }
    }
  }
</style>
