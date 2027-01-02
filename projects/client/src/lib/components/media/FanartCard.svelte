<script lang="ts">
  import { resolve } from '$app/paths';
  import DroppedBadge from '$lib/components/badges/DroppedBadge.svelte';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import { whenInViewport } from '$lib/utils/actions/whenInViewport.ts';
  import { toCardHeading } from './_internal/toCardHeading.ts';
  import { toCardTooltip } from './_internal/toCardTooltip.ts';
  import EpisodeTitle from './EpisodeTitle.svelte';
  import type { FanartCardProps } from './FanartCardProps.ts';

  const {
    media,
    href,
    droppedAt,
    showHref,
    image,
    caption,
    badges,
    actions,
    logo,
    variant,
    showLine = 'always',
  }: FanartCardProps = $props();

  const id = $props.id();
  const badgesId = `${id}-badges`;

  let isInView = $state(false);

  const tooltip = $derived(toCardTooltip(media));
  const heading = $derived(toCardHeading(media));
</script>

<div
  class="trakt-fanart-card"
  data-type={media.type}
  data-variant={variant}
  data-show-line={showLine}
  class:is-dropped={droppedAt != null}
  use:whenInViewport={() => (isInView = true)}
>
  <div class="fanart" {@attach hint(() => tooltip)}>
    {@render badges?.()}
    <!-- Named by its own label, then by what its badge says. -->
    <a
      {id}
      class="fanart-link"
      href={resolve(href)}
      aria-label={heading}
      aria-labelledby="{id} {badgesId}"
    >
      <div class="art">{@render image()}</div>
      {#if logo}
        <div class="media-logo">{@render logo()}</div>
      {/if}
      <div class="shadow"></div>
      <!-- In the link, over the art and its shade, so it neither hides nor takes the link's press. -->
      <span id={badgesId} class="fanart-badges">
        {#if droppedAt}
          <DroppedBadge {droppedAt} />
        {/if}
      </span>
    </a>
    <div class="titles">
      {#if caption}
        <div class="caption">{@render caption()}</div>
      {/if}
      <h3 class="card-title">
        {#if media.type === 'episode' && showLine !== 'never'}
          <!-- In the heading, so it reads the show; under a logo, read, not seen, and unlinked so no hidden link takes focus. -->
          <span
            class="show-title"
            class:is-visually-hidden={logo !== undefined}
          >
            {#if showHref && !logo}
              <a class="show-link" href={resolve(showHref)}>{media.show}</a>
            {:else}
              {media.show}
            {/if}
          </span>
        {/if}
        <a class="title-link" href={resolve(href)}>
          {#if media.type === 'episode'}
            <span class="title-name">
              <EpisodeTitle
                season={media.season}
                number={media.number}
                title={media.title}
              />
            </span>
          {:else}
            <span class="title-name">{media.title}</span>
            {#if media.year != null}
              <span class="year">{media.year}</span>
            {/if}
          {/if}
        </a>
      </h3>
    </div>
  </div>
  <div class="fanart-strip">
    {#if isInView && actions}
      {@render actions()}
    {/if}
  </div>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-fanart-card {
    .fanart {
      position: relative;
      overflow: hidden;
      aspect-ratio: var(--aspect-fanart);
      background: var(--color-surface);
    }

    .fanart-link {
      position: relative;
      display: block;

      // Drawn inside the box, which clips anything outside it.
      @include inset-focus-ring;
    }

    .fanart-badges {
      display: contents;
    }

    &.is-dropped .art :global(img) {
      filter: var(--filter-dropped);
    }

    &[data-variant='logo'] .art {
      opacity: var(--fanart-logo-dim);
    }

    .media-logo {
      position: absolute;
      inset-block-start: var(--fanart-logo-inset-block-start);
      inset-inline: var(--ni-0);
      display: flex;
      justify-content: center;
      height: var(--fanart-logo-height);
    }

    .shadow {
      position: absolute;
      inset-block-end: var(--ni-0);
      inset-inline: var(--ni-0);
      height: var(--ni-100);
      background: var(--gradient-section-fade);
      pointer-events: none;
    }

    .titles {
      position: absolute;
      inset-block-end: var(--art-caption-inset-block);
      inset-inline-start: var(--art-caption-inset-inline);
      // Room for a title link's focus ring: padding, not an inset, so the box stays as narrow as its text.
      padding-inline-end: var(--focus-ring-room);
    }

    &[data-show-line='phone'] .show-title {
      display: none;

      @include for-mobile {
        display: block;
      }
    }

    .caption {
      line-height: var(--line-height-heading);
    }

    .show-title,
    .card-title {
      font-family: var(--font-family-heading);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);
      text-shadow: var(--text-shadow-on-image);
    }

    .show-title {
      display: block;
      margin-block-end: var(--ni-5);
      color: var(--color-text-secondary);
      font-size: var(--font-size-text);

      &.is-visually-hidden {
        @include visually-hidden;
      }
    }

    // Over the press area of a caption's date, which can reach below its tag.
    .card-title {
      position: relative;
      color: var(--color-text-primary);
      font-size: var(--font-size-card-title-lg);
    }

    .show-link,
    .title-link {
      @include wrapping-link;
    }

    .show-link {
      @include inherited-link-style;
    }

    .title-link {
      // On the title alone: an underline on the link would run under the year.
      @include inherited-link-style('.title-name');
    }

    .year {
      // Chromium drops the space before an inline year from the link's accessible name.
      display: inline-block;
      color: var(--color-text-tertiary);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-text);
      font-weight: var(--font-weight-heading-light);
    }

    .fanart-strip {
      min-height: var(--quick-icons-height);
      // A frame that sets its cards on a surface of its own sets the strip's.
      background: var(--fanart-strip-surface, var(--color-surface-recessed));
    }
  }
</style>
