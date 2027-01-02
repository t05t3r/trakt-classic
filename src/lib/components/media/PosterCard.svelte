<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Pathname } from '$app/types';
  import DroppedBadge from '#lib/components/badges/DroppedBadge.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import { whenInViewport } from '#lib/utils/attachments/whenInViewport.ts';
  import { toCardHeading } from './_internal/toCardHeading.ts';
  import { toCardTooltip } from './_internal/toCardTooltip.ts';
  import EpisodeTitle from './EpisodeTitle.svelte';
  import type { PosterCardProps } from './PosterCardProps.ts';

  const {
    media,
    href,
    droppedAt,
    image,
    tooltipLine,
    rank,
    actions,
    badges,
    progress,
    chips,
    showHref,
    showLead,
    subtitle,
    lines,
  }: PosterCardProps = $props();

  const id = $props.id();
  const badgesId = `${id}-badges`;

  let isInView = $state(false);

  const tooltip = $derived({
    ...toCardTooltip(media, tooltipLine),
    isPassThrough: true,
  });
  // One on the whole card, as its parts all lead to the same page.
  const personTooltip = $derived(
    media.type === 'person'
      ? { ...tooltip, opensOnFocusWithin: true }
      : undefined,
  );
  const heading = $derived(toCardHeading(media));
  const showTitle = $derived('show' in media ? media.show : undefined);
  const posterLabel = $derived(
    showTitle === undefined ? heading : `${showTitle} ${heading}`,
  );
  const show = $derived(
    showHref && showTitle !== undefined
      ? { href: showHref, title: showTitle }
      : undefined,
  );
</script>

{#snippet showLink(target: { href: Pathname; title: string })}
  <a class="show-link ellipsis" href={resolve(target.href)}>{target.title}</a>
{/snippet}

<div
  class={['trakt-poster-card', { 'is-dropped': droppedAt != null }]}
  data-type={media.type}
  {@attach whenInViewport(() => (isInView = true))}
  {@attach hint(() => personTooltip)}
>
  {#if rank}
    <div class="poster-rank">{@render rank()}</div>
  {/if}
  {#if media.type === 'person'}
    <!-- The name links to the same page. -->
    <a
      class="poster"
      href={resolve(href)}
      tabindex="-1"
      aria-hidden="true"
    >
      {@render image()}
    </a>
  {:else}
    <!-- Named by its own label, then by what its badges say. -->
    <!-- The tooltip opens outside the poster, over links whose press it must not take. -->
    <a
      {id}
      class="poster"
      href={resolve(href)}
      aria-label={posterLabel}
      aria-labelledby="{id} {badgesId}"
      {@attach hint(() => tooltip)}
    >
      {@render image()}
      <span id={badgesId} class="poster-badges">
        {@render badges?.()}
        {#if droppedAt}
          <DroppedBadge {droppedAt} />
        {/if}
      </span>
    </a>
    <div class="poster-strip">
      {#if isInView && actions}
        {@render actions()}
      {/if}
    </div>
  {/if}
  <div class={['titles', { 'has-progress': progress != null }]}>
    {#if progress}
      <div class="card-progress">{@render progress()}</div>
    {/if}
    <!-- The tooltip opens over the strip's icons, whose press it must not take. -->
    <h3
      class="card-title"
      {@attach hint(() => personTooltip ? undefined : tooltip)}
    >
      <!-- One stop for this page: the poster, or the name where the headshot is out of the tab order. -->
      <a
        class="title-link ellipsis"
        href={resolve(href)}
        tabindex={media.type === 'person' ? undefined : -1}
      >
        {#if media.type === 'episode'}
          <EpisodeTitle
            season={media.season}
            number={media.number}
            title={media.title}
          />
        {:else}
          {heading}
        {/if}
      </a>
    </h3>
    {#if chips}
      <div class="card-chips">{@render chips()}</div>
    {/if}
    {#if show}
      <h4 class="card-subtitle">
        {#if showLead}
          <span class="show-row">
            {@render showLead()}
            {@render showLink(show)}
          </span>
        {:else}
          {@render showLink(show)}
        {/if}
      </h4>
    {/if}
    {#if lines}
      {#each lines as line, index (index)}
        <h4 class="card-subtitle">{@render line()}</h4>
      {/each}
    {:else if subtitle}
      <h4 class="card-subtitle">{@render subtitle()}</h4>
    {/if}
  </div>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-poster-card {
    // Places the rank, which sits outside the poster's clip.
    position: relative;

    .poster-rank {
      @include rank-overhang;

      left: 50%;
      transform: translateX(-50%);
    }

    .poster {
      position: relative;
      display: block;
      overflow: hidden;

      // Drawn inside the box, so a cell at the viewport's edge keeps the ring on screen.
      @include inset-focus-ring;
    }

    // Only groups the badges, which place themselves on the poster.
    .poster-badges {
      display: contents;
    }

    // Hooks a grid sets to draw a divider before the poster and its strip.
    .poster,
    .poster-strip {
      margin-inline-start: var(--poster-card-divider-offset, var(--ni-0));
      border-inline-start: var(--poster-card-divider, none);
    }

    &.is-dropped .poster :global(img) {
      filter: var(--filter-dropped);
    }

    // Positioned like the poster, so a faded neighbour cannot paint over its divider.
    .poster-strip {
      position: relative;
      min-height: var(--quick-icons-height-sm);
      background: var(--card-strip-surface);
    }

    // Its own formatting root keeps the title's top margin inside it.
    .titles {
      position: relative;
      display: flow-root;
      margin-block-end: var(--ni-5);
      text-align: center;
    }

    // Room for the show link's focus ring, which a grid sets where its cells have no padding.
    // A person's name shows its ring on the headshot.
    &:not([data-type='person']) .titles {
      padding-inline: var(--poster-card-titles-padding, var(--ni-0));
    }

    .card-progress {
      position: absolute;
      inset-block-start: var(--ni-0);
      inset-inline: var(--ni-0);
    }

    .card-title {
      height: var(--line-height-card-title);
      margin-block-start: var(--ni-10);
      font-size: var(--font-size-card-title);
      line-height: var(--line-height-card-title);
    }

    .titles.has-progress .card-title {
      margin-block-start: var(--ni-14);
    }

    // Clipped here, not on the heading, so the heading leaves its focus ring whole.
    .title-link,
    .show-link {
      @include clipped-inline-box;
      @include inherited-link-style;
    }

    .title-link {
      color: var(--color-text-primary);
    }

    .show-row {
      display: inline-flex;
      align-items: center;
      max-width: 100%;
      vertical-align: top;

      .show-link {
        min-width: var(--ni-0);
      }
    }

    .card-subtitle {
      height: var(--line-height-card-subtitle);
      margin-block-start: var(--ni-5);
      color: var(--color-text-muted);
      font-size: var(--font-size-card-subtitle);
      line-height: var(--line-height-card-subtitle);
    }

    // Each chip leaves a gap after it, so a gap as wide before the row centres it.
    .card-chips {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      margin-block-start: var(--ni-5);
      // Beside the margin each chip leaves under it.
      padding-block-end: var(--ni-5);
      padding-inline-start: var(--ni-5);
    }

    &[data-type='person'] {
      .titles {
        margin-block-end: var(--ni-0);
      }

      .card-title {
        margin-block-start: var(--ni-8);
        font-size: var(--font-size-text);
        font-weight: var(--font-weight-heading);
      }

      // No part of a person's card changes under a hover.
      .title-link:hover {
        text-decoration: none;
      }

      // The name is the one tab stop, and its ring shows on the headshot.
      .title-link:focus-visible {
        @include no-focus-ring;
      }

      &:has(.title-link:focus-visible) .poster::after {
        @include focus-ring-layer;
      }
    }
  }
</style>
