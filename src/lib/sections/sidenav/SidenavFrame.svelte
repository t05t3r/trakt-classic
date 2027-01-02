<script lang="ts">
  import { useStoredToggle } from '#lib/stores/useStoredToggle.ts';
  import { tick } from 'svelte';
  import Sidenav from './_internal/Sidenav.svelte';
  import type { SidenavFrameProps } from './_internal/SidenavFrameProps.ts';

  const SIDENAV_COLLAPSED_KEY = 'trakt-sidenav-collapsed';

  const { children, bar, ...sidenav }: SidenavFrameProps = $props();

  const { isOn: isCollapsed, toggle } = useStoredToggle(SIDENAV_COLLAPSED_KEY);

  let column: HTMLDivElement | undefined = $state();

  // The frame is animated while the column runs a slide, which only a press starts.
  let isAnimated = $state(false);

  // getAnimations flushes style, so it lists the slide an update just started, and never a 0ms one.
  const readSlide = () => {
    isAnimated = (column?.getAnimations().length ?? 0) > 0;
  };

  // The press turns the transition on, so its update can start the slide.
  const onToggle = async () => {
    isAnimated = true;
    toggle();
    await tick();
    readSlide();
  };

  // A slide that ends is no longer listed; a reversed one still is.
  const onSlideStop = (event: TransitionEvent) => {
    if (event.target !== event.currentTarget) return;

    readSlide();
  };
</script>

<div
  class={[
    'trakt-sidenav-frame',
    { 'is-collapsed': $isCollapsed, 'is-animated': isAnimated },
  ]}
>
  <div
    class="sidenav-column"
    bind:this={column}
    ontransitionend={onSlideStop}
    ontransitioncancel={onSlideStop}
  >
    <div class="sidenav-panel">
      <Sidenav {...sidenav} collapse={{ expanded: !$isCollapsed, onToggle }} />
    </div>
  </div>
  <div class="frame">
    {@render children()}
    {@render bar?.()}
  </div>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // The flex stretch keeps the column as tall as the frame, so the panel sticks.
  .trakt-sidenav-frame {
    display: flex;
    background: var(--color-surface);

    .sidenav-column {
      position: relative;
      flex: none;
      inline-size: var(--sidenav-width);
      min-block-size: 100vh;
    }

    .sidenav-panel {
      position: sticky;
      inset-block-start: var(--ni-0);
      padding: calc(var(--ni-15) + var(--header-height)) var(--ni-20)
        var(--ni-20);
    }

    // Capped at the window, so a sidenav taller than a short window scrolls on its own.
    &:not(.is-collapsed) .sidenav-panel {
      @include thin-scrollbar;

      box-sizing: border-box;
      max-block-size: 100vh;
      overflow-y: auto;
    }

    .frame {
      @include section-surface;

      position: relative;
      z-index: var(--layer-raised);
      flex: 1 1 0;
      min-inline-size: 0;
      margin-block-start: var(--header-height);
      border-inline-start: var(--border-thickness-xxs) solid
        var(--color-border-subtle);
    }

    // Takes no width at once, so the frame widens in one step and the column slides over it.
    &.is-collapsed .sidenav-column,
    &.is-animated .sidenav-column {
      z-index: var(--layer-floating);
      margin-inline-end: var(--sidenav-offset-collapsed);
      background: var(--color-surface);
    }

    &.is-animated .sidenav-column {
      transition: transform var(--transition-default);
    }

    &.is-collapsed .sidenav-column {
      transform: translateX(
        calc(var(--rtl-sign) * var(--sidenav-offset-collapsed))
      );
    }

    // The sidenav becomes a block above the frame, and a stored collapse is ignored.
    @include for-desktop-and-below {
      display: block;

      .sidenav-column,
      &.is-collapsed .sidenav-column,
      &.is-animated .sidenav-column {
        z-index: auto;
        inline-size: auto;
        min-block-size: auto;
        margin-block-start: var(--header-height);
        margin-inline-end: var(--ni-0);
        transform: none;
        transition: none;
      }

      .sidenav-panel {
        position: static;
        padding: var(--ni-10) var(--ni-10) var(--ni-0);
      }

      &:not(.is-collapsed) .sidenav-panel {
        max-block-size: none;
        overflow-y: visible;
      }

      .frame {
        margin: var(--ni-0);
      }
    }

    @include for-mobile {
      .frame {
        border-inline-start: none;
      }
    }
  }
</style>
