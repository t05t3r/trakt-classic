<script lang="ts">
  import { resolve } from '$app/paths';
  import { scrollActiveItemIntoView } from '$lib/utils/actions/scrollActiveItemIntoView.ts';
  import IconChevronUp from '@tabler/icons-svelte/icons/chevron-up';
  import type { SidenavNavProps } from './SidenavNavProps.ts';

  const { label, items }: SidenavNavProps = $props();

  const labelId = $props.id();

  let isExpanded = $state(true);
</script>

<!-- The links are the nav's own children, so the selected one scrolls the nav itself. -->
<nav class="trakt-sidenav-nav" aria-labelledby={labelId}>
  <h3 id={labelId} class="sidenav-nav-heading">
    <button
      type="button"
      class="sidenav-nav-toggle"
      aria-expanded={isExpanded}
      onclick={() => (isExpanded = !isExpanded)}
    >
      {label}
      <IconChevronUp
        class="sidenav-nav-chevron trakt-icon-expander"
        aria-hidden="true"
      />
    </button>
  </h3>
  {#if isExpanded}
    {#each items as item (item.href)}
      <a
        class="sidenav-nav-link"
        href={resolve(item.href)}
        aria-current={item.selected ? 'page' : undefined}
        use:scrollActiveItemIntoView={item.selected}
      >
        {item.label}
      </a>
    {/each}
  {/if}
</nav>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-sidenav-nav {
    margin-block-start: var(--ni-24);

    .sidenav-nav-heading {
      @include heavy-heading-font;

      margin: var(--ni-0) var(--ni-0) var(--ni-10);
      padding-block-end: var(--ni-5);
      color: var(--color-text-heading-muted);
      font-size: var(--font-size-heading-muted);
      line-height: var(--line-height-heading);
      text-transform: uppercase;
    }

    // Centred, so the chevron does not sit on the baseline and stretch the line.
    .sidenav-nav-toggle {
      display: inline-flex;
      align-items: center;
      padding: var(--ni-0);
      border: none;
      background: none;
      color: inherit;
      text-transform: inherit;
      cursor: row-resize;
    }

    :global(.sidenav-nav-chevron) {
      width: var(--icon-size-sidenav-chevron);
      height: var(--icon-size-sidenav-chevron);
      margin-inline-start: var(--ni-5);
      color: var(--color-sidenav-chevron);
      stroke-width: var(--icon-stroke-chrome);
      transition: transform var(--transition-fast);
    }

    .sidenav-nav-link {
      @include inherited-link-style;

      display: block;
      margin-block-end: var(--ni-10);
      color: var(--color-text-primary);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-sidenav-link);
      font-weight: var(--font-weight-heading-light);
      line-height: var(--line-height-sidenav-link);

      &[aria-current='page'] {
        color: var(--color-link);
        font-weight: var(--font-weight-heading);
      }
    }

    // One strip per group, the first and last padded apart from the title and the frame.
    @include for-desktop-and-below {
      @include scroll-strip;

      margin-block: var(--ni-0);
      margin-inline: var(--ni-neg-10);
      padding: var(--ni-3) var(--ni-10);
      background: var(--color-surface-raised);
      white-space: nowrap;

      &:first-of-type {
        margin-block-start: var(--ni-15);
        padding-block-start: var(--ni-10);
      }

      &:last-of-type {
        padding-block-end: var(--ni-10);
      }

      .sidenav-nav-heading {
        display: inline-block;
        margin-block: var(--ni-0);
        margin-inline: var(--ni-0) var(--ni-10);
      }

      :global(.sidenav-nav-chevron) {
        display: none;
      }

      .sidenav-nav-link {
        display: inline-block;
        margin-block: var(--ni-0);
        margin-inline: var(--ni-0) var(--ni-10);
      }
    }
  }
</style>
