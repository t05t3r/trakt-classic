<script lang="ts">
  import { resolve } from '$app/paths';
  import Certification from '#lib/components/badges/Certification.svelte';
  import SegmentBar from '#lib/components/link/SegmentBar.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import HeroBackdrop from '#lib/features/image/components/HeroBackdrop.svelte';
  import ContainerPage from '#lib/sections/layout/ContainerPage.svelte';
  import HeroTag from './_internal/HeroTag.svelte';
  import type { SummaryHeroProps } from './_internal/SummaryHeroProps.ts';

  const {
    backdrop,
    title,
    titleHref,
    sxe,
    year,
    certification,
    current,
    currentAs,
    crumbs = [],
    tag,
    poster,
    ratings,
    neighbours,
  }: SummaryHeroProps = $props();

  const hasPages = $derived(Boolean(current) || crumbs.length > 0);
</script>

{#snippet titleText()}
  {#if sxe}
    {sxe}
    <span class="hero-title-main">{title}</span>
  {:else}
    {title}
  {/if}
{/snippet}

{#snippet heroTag()}
  {#if tag}
    <div class="hero-bar-tags"><HeroTag {...tag} /></div>
  {/if}
{/snippet}

<section
  class={['trakt-summary-hero', { 'has-ratings': ratings !== undefined }]}
>
  <HeroBackdrop src={backdrop} position="hero" />
  <div class="hero-shade"></div>
  {#if neighbours}
    <div class="hero-neighbours">{@render neighbours()}</div>
  {/if}
  <div class="hero-title-block">
    {#if poster}
      <div class="hero-mobile-poster">{@render poster()}</div>
    {/if}
    <ContainerPage>
      <div data-layout="grid">
        <div class="hero-title-column" data-grid-column>
          <!-- A second copy, shown on phones alone, in place of the bar's. -->
          {#if hasPages && tag}
            <div class="hero-mobile-tags">
              <SegmentBar
                label={m.label_breadcrumb_navigation()}
                links={[]}
                end={heroTag}
              />
            </div>
          {/if}
          {#if hasPages || tag}
            <div class="hero-bar">
              <SegmentBar
                label={m.label_breadcrumb_navigation()}
                {current}
                {currentAs}
                links={crumbs}
                end={heroTag}
              />
            </div>
          {/if}
          <!-- No whitespace between the year and the chip: the chip's margin is the whole gap. -->
          <h1 class="hero-title" data-variant={sxe ? 'episode' : undefined}>
            {#if titleHref}
              <a class="hero-link" href={resolve(titleHref)}>
                <span class="hero-link-text">{@render titleText()}</span>
              </a>
            {:else}
              {@render titleText()}
            {/if}
            {#if year != null}
              <span class="hero-year">{year}</span>
            {/if}{#if certification}
              <Certification {certification} />
            {/if}
          </h1>
        </div>
      </div>
    </ContainerPage>
  </div>
  {#if ratings}
    <div class="hero-ratings">{@render ratings()}</div>
  {/if}
</section>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-summary-hero {
    position: relative;
    overflow: hidden;
    height: var(--hero-height);
    background: var(--color-background);
    color: var(--color-text-primary);

    .hero-shade {
      position: absolute;
      inset-inline: var(--ni-0);
      inset-block-end: var(--ratings-bar-height);
      height: var(--ni-120);
      background: var(--gradient-hero-fade);
    }

    .hero-title-block {
      position: absolute;
      inset-inline: var(--ni-0);
      inset-block-end: var(--ni-70);
    }

    .hero-mobile-poster,
    .hero-mobile-tags {
      display: none;
    }

    // A band across the hero that passes the pointer through to it, its links aside.
    .hero-neighbours {
      position: absolute;
      z-index: var(--layer-raised);
      inset-block-start: var(--ni-188);
      inset-inline: var(--ni-0);
      pointer-events: none;
    }

    .hero-ratings {
      position: absolute;
      inset-inline: var(--ni-0);
      inset-block-end: var(--ni-0);
    }

    // The title lines up with the info column below the hero.
    .hero-title-column {
      @include summary-info-column;
    }

    .hero-bar {
      margin-block-end: var(--ni-8);
    }

    // No box of its own, so the bar's flex item is the tag, which a role lets shrink.
    .hero-bar-tags {
      display: contents;
    }

    // A linked title keeps its heading's colour until hovered.
    .hero-link {
      @include tinted-link-style(var(--color-accent));

      color: inherit;
    }

    // Inline, so the year follows on the title's last line. The link is lifted over the phone poster's shadow,
    // and its text over its own focus ring, which would cover the letters of a wrapped title.
    .hero-link,
    .hero-link-text {
      position: relative;
    }

    .hero-title {
      margin: var(--ni-0);
      font-size: var(--font-size-h1);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-hero-title);
      text-shadow: var(--text-shadow-on-image);
    }

    .hero-title[data-variant='episode'] .hero-title-main {
      font-weight: var(--font-weight-heading-light);
    }

    .hero-year {
      color: var(--color-text-help);
      font-size: var(--font-size-hero-year);
      font-weight: var(--font-weight-heading-light);
    }

    @include for-mobile {
      height: var(--hero-height-mobile);

      .hero-shade {
        height: var(--ni-150);
      }

      .hero-neighbours {
        display: none;
      }

      .hero-title-block {
        inset-block-end: var(--ni-110);
      }

      .hero-mobile-poster {
        display: block;
        position: absolute;
        inset-inline-start: var(--ni-12);
        inset-block-end: var(--ni-2);
      }

      // The column clears the poster's slot whether or not a poster fills it.
      .hero-title-column {
        margin-inline-start: var(--ni-80);
      }

      .hero-mobile-tags {
        display: block;
        margin-block-end: var(--ni-2);

        & + .hero-bar .hero-bar-tags {
          display: none;
        }
      }

      .hero-bar {
        margin-block-end: var(--ni-6);
      }
    }

    // With no ratings bar, the title and the shade drop into its place at every width.
    &:not(.has-ratings) {
      .hero-shade {
        inset-block-end: var(--ni-0);
      }

      .hero-title-block {
        inset-block-end: var(--ni-10);
      }
    }
  }
</style>
