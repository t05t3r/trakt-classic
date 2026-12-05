<script lang="ts">
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconArrowsDiagonal from '@tabler/icons-svelte/icons/arrows-diagonal';
  import IconArrowsDiagonalMinimize2 from '@tabler/icons-svelte/icons/arrows-diagonal-minimize-2';
  import type { SidenavCollapseProps } from './SidenavCollapseProps.ts';

  const { expanded, onToggle }: SidenavCollapseProps = $props();

  const label = m.button_label_toggle_sidenav();
</script>

<button
  type="button"
  class="trakt-sidenav-collapse"
  class:is-collapsed={!expanded}
  aria-label={label}
  aria-expanded={expanded}
  onclick={onToggle}
  {@attach hint(() => ({ content: label }))}
>
  {#if expanded}
    <IconArrowsDiagonalMinimize2
      class="sidenav-collapse-icon"
      aria-hidden="true"
    />
  {:else}
    <IconArrowsDiagonal class="sidenav-collapse-icon" aria-hidden="true" />
  {/if}
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // Hangs off the sidenav's start edge, past its end edge once collapsed.
  .trakt-sidenav-collapse {
    position: absolute;
    inset-block-start: var(--ni-neg-7);
    inset-inline-start: var(--ni-neg-21);
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: var(--ni-22);
    block-size: var(--ni-30);
    padding: var(--ni-0);
    padding-inline-start: var(--ni-5);
    border: none;
    border-start-end-radius: var(--border-radius-m);
    border-end-end-radius: var(--border-radius-m);
    background: none;
    color: var(--color-sidenav-collapse);
    cursor: pointer;
    // Stays shown while the collapsed sidenav around it hides.
    visibility: visible;
    transition: color var(--transition-default);

    @include for-mouse {
      &:hover {
        color: var(--color-text-primary);
      }
    }

    &.is-collapsed {
      inset-inline-start: auto;
      inset-inline-end: var(--ni-neg-44);
      background: var(--color-surface);
    }

    @include for-desktop-and-below {
      display: none;
    }

    :global(.sidenav-collapse-icon) {
      width: var(--icon-size-sidenav-collapse);
      height: var(--icon-size-sidenav-collapse);
      stroke-width: var(--icon-stroke-chrome);
    }
  }
</style>
