<script lang="ts">
  import { resolve } from '$app/paths';
  import OnwardLink from '$lib/components/headers/OnwardLink.svelte';
  import SeeMoreIcon from '$lib/components/headers/SeeMoreIcon.svelte';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import type { InfoSection } from '$lib/sections/summary/InfoSection.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import SummaryPosterImage from './SummaryPosterImage.svelte';
  import type { SummarySidebarProps } from './SummarySidebarProps.ts';

  const { poster, links, sections, activeId }: SummarySidebarProps = $props();

  const toEntryLabel = ({ label, count }: InfoSection) =>
    count === undefined
      ? label
      : m.text_stats_count({ count: toGroupedNumber(count), unit: label });
</script>

<div class="trakt-summary-sidebar">
  <div class="sidebar-poster-frame">
    <SummaryPosterImage {...poster} class="sidebar-poster" loading="eager" />
  </div>

  <ul class="sidebar-sections" role="list">
    {#each sections as section (section.id)}
      {@const isActive = section.id === activeId}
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
          {@const { href, label } = section.more}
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

  {#if links.length > 0}
    <ul class="sidebar-links" role="list">
      {#each links as link (link.key)}
        <li>
          <a
            class="sidebar-link"
            href={link.href}
            target="_blank"
            rel="external noopener"
          >
            {link.label}
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-summary-sidebar {
    .sidebar-poster-frame {
      border: var(--ni-3) solid var(--color-border-poster);
      box-shadow: var(--shadow-poster);
    }

    .sidebar-sections,
    .sidebar-links {
      padding: var(--ni-0);
      list-style: none;
    }

    .sidebar-sections {
      margin: var(--ni-10) var(--ni-0) var(--ni-0);

      .sidebar-section {
        display: flex;
        align-items: center;
        border-block-end: var(--border-thickness-xxs) solid var(--color-border);
      }
    }

    .sidebar-section-link,
    .sidebar-section-more {
      @include sidebar-entry-look;
    }

    .sidebar-section-link {
      flex: 1;
      display: block;

      &[aria-current='true'] {
        color: var(--color-link);
      }

      // Its hover is as specific as the current rule above, so it has to come later to win.
      @include tinted-link-style(var(--color-text-primary));
    }

    // Padded at its start too, its icon alone too narrow a target.
    .sidebar-section-more {
      @include tinted-link-style;

      display: inline-flex;
      padding-inline-start: var(--ni-6);
    }

    .sidebar-links {
      display: flex;
      flex-wrap: wrap;
      margin-block: var(--ni-8);
      margin-inline-start: var(--ni-neg-6);
      padding-block-end: var(--ni-6);
    }

    .sidebar-link {
      display: inline-block;
      margin-block-start: var(--ni-6);
      margin-inline-start: var(--ni-6);
      padding: var(--ni-3) var(--ni-5);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-small);
      font-weight: var(--font-weight-heading-light);

      @include external-chip;
    }
  }
</style>
