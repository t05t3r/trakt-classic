<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Pathname } from '$app/types';
  import PendingSpinner from '#lib/components/feedback/PendingSpinner.svelte';
  import type { StepLink } from '#lib/components/pagination/StepLink.ts';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import WatchedFilterMenu from '#lib/features/filters/WatchedFilterMenu.svelte';
  import IconCaretLeftFilled from '@tabler/icons-svelte/icons/caret-left-filled';
  import IconCaretRightFilled from '@tabler/icons-svelte/icons/caret-right-filled';
  import type { Snippet } from 'svelte';
  import SidenavCollapse from './SidenavCollapse.svelte';
  import type { SidenavProps } from './SidenavProps.ts';

  const {
    title,
    titleMenu,
    prev,
    next,
    loading = false,
    eye,
    controls,
    description,
    nav,
    collapse,
  }: SidenavProps = $props();

  // Half the icon's width, centred on each caret's ink, so each svg is its glyph's box.
  const PREV_GLYPH_BOX = '5 0 12 24';
  const NEXT_GLYPH_BOX = '7 0 12 24';
</script>

{#snippet spinner()}
  <span class="sidenav-spinner"><PendingSpinner /></span>
{/snippet}

{#snippet step({
  href,
  label,
  rel,
  caret: Caret,
  glyphBox,
  after,
}: StepLink & {
  href: Pathname;
  rel: 'prev' | 'next';
  caret: typeof IconCaretLeftFilled;
  glyphBox: string;
  after?: Snippet;
})}
  <span class="sidenav-page-step" data-rel={rel}>
    <a
      class="sidenav-step"
      href={resolve(href)}
      {rel}
      aria-label={label}
      {@attach hint(() => ({ content: label }))}
    >
      <Caret
        class="sidenav-caret trakt-icon-directional"
        viewBox={glyphBox}
        aria-hidden="true"
      />
    </a>{@render after?.()}
  </span>
{/snippet}

{#snippet prevSide()}
  {#if prev?.href}
    {@render step({
      href: prev.href,
      label: prev.label,
      rel: 'prev',
      caret: IconCaretLeftFilled,
      glyphBox: PREV_GLYPH_BOX,
    })}
  {:else if prev}
    <!-- Held empty, so the title starts at the same x on every page of a paged list. -->
    <span class="sidenav-page-step" data-rel="prev" aria-hidden="true"></span>
  {/if}
{/snippet}

{#snippet nextSide()}
  {#if next?.href}
    {@render step({
      href: next.href,
      label: next.label,
      rel: 'next',
      caret: IconCaretRightFilled,
      glyphBox: NEXT_GLYPH_BOX,
      after: loading ? spinner : undefined,
    })}
  {/if}
  {#if loading && !next?.href}
    {@render spinner()}
  {/if}
{/snippet}

{#snippet end()}
  {#if eye || controls}
    <div class="sidenav-title-end">
      <span class="sidenav-title-controls">
        {@render controls?.()}
        {#if eye}
          <WatchedFilterMenu {...eye} glyph="filled" />
        {/if}
      </span>
    </div>
  {/if}
{/snippet}

<div class={['trakt-sidenav', { 'is-collapsed': !collapse.expanded }]}>
  {#if titleMenu}
    <h1 class="sidenav-label">{title}</h1>
    <div class="sidenav-title has-menu">
      <!-- Each side is a line box in the title's font, which centres its caret on the x-height. -->
      <div class="sidenav-title-side">{@render prevSide()}</div>
      <div class="sidenav-title-menu">{@render titleMenu()}</div>
      <div class="sidenav-title-side">{@render nextSide()}</div>
      {@render end()}
    </div>
  {:else}
    <div class="sidenav-title">
      <!-- Flush to the title, so no word space shifts it or widens a caret's gap. -->
      {@render prevSide()}<h1 class="sidenav-heading">{title}</h1>{@render nextSide()}
      {@render end()}
    </div>
  {/if}
  <div class="sidenav-description">
    <h2 class="sidenav-subheading">{@render description()}</h2>
    <SidenavCollapse {...collapse} />
  </div>
  {@render nav?.()}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-sidenav {
    // Hidden once the slide ends, so its links leave the tab order.
    &.is-collapsed {
      visibility: hidden;
      transition: visibility 0s linear var(--transition-default);

      // The page's headings stay in the accessibility tree; the slide puts them off-screen.
      .sidenav-heading,
      .sidenav-label,
      .sidenav-subheading {
        visibility: visible;
      }
    }

    @include for-desktop-and-below {
      &.is-collapsed {
        visibility: visible;
        transition: none;
      }
    }

    .sidenav-title,
    .sidenav-subheading {
      color: var(--color-text-primary);
      font-family: var(--font-family-heading);
      line-height: var(--line-height-heading);
    }

    // The carets, the controls and the eye are the heading's siblings, so their labels stay out of its name.
    .sidenav-title {
      // One gap on both sides of the title, so the carets' ink sits as far from it.
      --sidenav-caret-gap: var(--ni-7);

      font-size: var(--font-size-sidenav-title);
      font-weight: var(--font-weight-heading);

      @include for-desktop-and-below {
        --sidenav-caret-gap: var(--ni-5);
      }
    }

    .sidenav-heading {
      display: inline;
      margin: var(--ni-0);
      font: inherit;
    }

    .sidenav-label {
      @include sidenav-heading-look;

      margin: var(--ni-0);
    }

    .sidenav-spinner {
      @include control-spinner;

      margin-inline-start: var(--ni-10);
    }

    .sidenav-step {
      @include tinted-link-style(var(--color-text-primary));

      display: inline-flex;
      align-items: center;
      block-size: var(--ni-24);
      color: var(--color-link);
    }

    :global(.sidenav-caret) {
      width: var(--icon-width-sidenav-caret);
      height: var(--icon-size-sidenav-caret);
    }

    // As tall as the caret's link or the controls' glyphs, so middle alignment centres the ink on the title's x-height.
    .sidenav-page-step,
    .sidenav-title-controls {
      display: inline-flex;
      vertical-align: middle;
    }

    .sidenav-title-controls {
      gap: var(--icon-button-gap);
    }

    // Each link's hit box spans its glyph, the gap up to the title and a reach past the glyph's far side.
    .sidenav-page-step[data-rel='prev'] {
      // The glyph and the gap, link or not, so an empty place holds the same room.
      inline-size: var(--icon-width-sidenav-caret);
      padding-inline-end: var(--sidenav-caret-gap);
      // Back by the glyph's side bearing, so its ink starts at the text edge.
      margin-inline-start: var(--ni-neg-2);

      .sidenav-step {
        flex: none;
        margin-inline-start: var(--ni-neg-10);
        padding-inline: var(--ni-10) var(--sidenav-caret-gap);

        // The screen's edge would cut a ring outside it.
        @include for-desktop-and-below {
          position: relative;

          @include inset-focus-ring;

          // The box starts this far off screen, so the ring starts at the edge.
          &:focus-visible::after {
            inset-inline-start: var(--ni-2);
          }
        }
      }
    }

    .sidenav-page-step[data-rel='next'] {
      // The spinner's containing block.
      position: relative;

      .sidenav-step {
        padding-inline: var(--sidenav-caret-gap) var(--ni-10);
      }

      // The link's end padding is its gap from the caret.
      .sidenav-spinner {
        margin-inline-start: var(--ni-0);
      }
    }

    // Out of flow at the end of the caret's link or the title menu, so loading moves nothing.
    .sidenav-page-step[data-rel='next'] .sidenav-spinner,
    .sidenav-title-menu + .sidenav-title-side > .sidenav-spinner {
      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-start: 100%;
      display: flex;
      align-items: center;
    }

    // In the title's font, so its line box is the title's and the controls sit on the carets' line.
    .sidenav-title-end {
      float: inline-end;
    }

    // A row, so a long menu wraps beside its carets rather than below them.
    .sidenav-title.has-menu {
      display: flex;
      align-items: flex-start;

      .sidenav-title-side,
      .sidenav-title-end {
        flex: none;
      }

      .sidenav-title-menu {
        min-inline-size: 0;
      }

      // On the menu's last line, where the spinner has nothing after it to cover.
      .sidenav-title-menu + .sidenav-title-side {
        // A spinner with no caret is out of flow here, so the empty side needs a line of height to centre it.
        position: relative;
        align-self: flex-end;
        min-block-size: 1lh;

        > .sidenav-spinner {
          margin-inline-start: var(--ni-2);
        }
      }

      .sidenav-title-end {
        margin-inline-start: auto;
        padding-inline-start: var(--ni-10);
      }
    }

    // Positioned for the collapse tab's offsets, with no box of its own.
    .sidenav-description {
      position: relative;
      margin-block-start: var(--ni-5);
    }

    .sidenav-subheading {
      margin: var(--ni-0);
      font-size: var(--font-size-sidenav-description);
      font-weight: var(--font-weight-heading-light);

      :global(:is(b, strong)) {
        font-weight: var(--font-weight-heading);
      }
    }
  }
</style>
