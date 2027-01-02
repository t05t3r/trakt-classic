<script lang="ts">
  import { resolve } from '$app/paths';
  import OnwardLink from '#lib/components/headers/OnwardLink.svelte';
  import SeeMoreIcon from '#lib/components/headers/SeeMoreIcon.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import type { InfoSection } from '#lib/sections/summary/InfoSection.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import type { SummarySidebarProps } from './SummarySidebarProps.ts';

  const { art, aside, sections, activeId }: SummarySidebarProps = $props();

  const toEntryLabel = ({ label, count }: InfoSection) =>
    count === undefined
      ? label
      : m.text_stats_count({ count: toGroupedNumber(count), unit: label });
</script>

<div class="trakt-summary-sidebar">
  <div class="sidebar-poster-frame">
    {@render art()}
  </div>

  {#if sections.length > 0}
    <ul class="sidebar-sections" role="list">
      {#each sections as section (section.id)}
        {const isActive = $derived(section.id === activeId)}
        <li class="sidebar-section">
          {#if section.href && !isActive}
            <OnwardLink href={section.href} label={toEntryLabel(section)} />
          {:else}
            <a
              class="sidebar-section-link"
              href={section.href ? resolve(section.href) : `#${section.id}`}
              aria-current={isActive ? 'true' : undefined}
            >
              {toEntryLabel(section)}
            </a>
          {/if}
          {#if section.more}
            {const { href, label } = $derived(section.more)}
            <!-- The tooltip opens over the entry above, whose press it must not take. -->
            <a
              class="sidebar-section-more"
              href={resolve(href)}
              aria-label={label}
              {@attach hint(() => ({ content: label, isPassThrough: true }))}
            >
              <SeeMoreIcon />
            </a>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}

  {@render aside?.()}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-summary-sidebar {
    .sidebar-poster-frame {
      border: var(--ni-3) solid var(--color-border-poster);
      box-shadow: var(--shadow-poster);
    }

    .sidebar-sections {
      margin: var(--ni-10) var(--ni-0) var(--ni-0);
      padding: var(--ni-0);
      list-style: none;

      .sidebar-section {
        display: flex;
        align-items: center;
        border-block-end: var(--border-thickness-xxs) solid var(--color-border);
      }
    }

    .sidebar-section-link {
      @include sidebar-entry-look;

      flex: 1;
      display: block;

      &[aria-current='true'] {
        color: var(--color-link);
      }

      // Its hover is as specific as the current rule above, so it has to come later to win.
      @include tinted-link-style(var(--color-text-primary));
    }

    // Its box hangs past its arrow, which lines up with the arrows of the entries above.
    .sidebar-section-more {
      @include icon-control;
      @include tinted-link-style;

      margin-block: centred-offset();
      margin-inline-end: centred-offset();
      color: var(--color-text-help);
    }
  }
</style>
