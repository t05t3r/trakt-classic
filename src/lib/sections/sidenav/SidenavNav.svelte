<script lang="ts" generics="T extends SidenavNavItem">
  import { resolve } from '$app/paths';
  import { scrollActiveItemIntoView } from '#lib/utils/attachments/scrollActiveItemIntoView.svelte.ts';
  import IconChevronDown from '@tabler/icons-svelte/icons/chevron-down';
  import type { SidenavNavItem, SidenavNavProps } from './SidenavNavProps.ts';

  const { label, items, action }: SidenavNavProps<T> = $props();

  const labelId = $props.id();

  let isExpanded = $state(true);
</script>

<!-- The rows are the nav's own children, so the selected one scrolls the nav itself. -->
<nav class="trakt-sidenav-nav" aria-labelledby={labelId}>
  <h3 id={labelId} class="sidenav-nav-heading">
    <button
      type="button"
      class="sidenav-nav-toggle"
      aria-expanded={isExpanded}
      onclick={() => (isExpanded = !isExpanded)}
    >
      {label}
      <IconChevronDown
        class="sidenav-nav-chevron trakt-icon-expander"
        aria-hidden="true"
      />
    </button>
  </h3>
  {#if isExpanded}
    {#each items as item, index (item.href)}
      <div
        class="sidenav-nav-row"
        {@attach scrollActiveItemIntoView(() => item.selected && index)}
      >
        <a
          class="sidenav-nav-link"
          href={resolve(item.href)}
          aria-current={item.selected ? 'page' : undefined}
          data-sveltekit-replacestate={item.replaceState ? '' : undefined}
        >
          {item.label}
          {#if item.detail}
            <span class="sidenav-nav-detail">{item.detail}</span>
          {/if}
        </a>
        {#if action}
          <span class="sidenav-nav-action">{@render action(item)}</span>
        {/if}
      </div>
    {/each}
  {/if}
</nav>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-sidenav-nav {
    margin-block-start: var(--ni-24);

    .sidenav-nav-heading {
      @include sidenav-heading-look;

      margin: var(--ni-0) var(--ni-0) var(--ni-10);
      padding-block-end: var(--ni-5);
    }

    // Centred, so the chevron does not sit on the baseline and stretch the line.
    .sidenav-nav-toggle {
      @include button-reset;
      @include hit-area;

      display: inline-flex;
      align-items: center;
      color: inherit;
      text-transform: inherit;
    }

    :global(.sidenav-nav-chevron) {
      @include control-glyph(var(--icon-size-inline));

      margin-inline-start: var(--ni-5);
      color: var(--color-sidenav-chevron);
    }

    .sidenav-nav-row {
      display: flex;
      align-items: flex-start;
      margin-block-end: var(--ni-10);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-sidenav-link);
      font-weight: var(--font-weight-heading-light);
      line-height: var(--line-height-sidenav-link);
    }

    .sidenav-nav-link {
      @include inherited-link-style;
      @include hit-area;

      flex: auto;
      min-inline-size: 0;
      color: var(--color-text-primary);
      overflow-wrap: anywhere;

      &[aria-current='page'] {
        color: var(--color-link);
        font-weight: var(--font-weight-heading);
      }
    }

    .sidenav-nav-detail {
      color: var(--color-text-muted);
      font-weight: var(--font-weight-heading-light);
    }

    // As tall as one line, so the control stays centred on the first of a wrapped label.
    // An icon button's box hangs past its glyph, all the row lays out.
    .sidenav-nav-action {
      display: flex;
      flex: none;
      align-items: center;
      block-size: 1lh;
      margin-inline: centred-offset();
      padding-inline-start: var(--ni-10);
    }

    .sidenav-nav-row {
      @include row-control-on-hover('.sidenav-nav-action');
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

      // As wide as its text, so a long label never runs under the row after it.
      .sidenav-nav-row {
        display: inline-flex;
        inline-size: max-content;
        margin-block: var(--ni-0);
        margin-inline: var(--ni-0) var(--ni-10);
      }

      .sidenav-nav-link {
        min-inline-size: var(--ni-24);
      }

      // From the label's end on, so a press on the label never lands on the control.
      .sidenav-nav-action {
        margin-inline-start: var(--ni-0);
        padding-inline-start: var(--ni-0);
      }
    }
  }
</style>
