<script lang="ts">
  import { resolve } from '$app/paths';
  import ContainerPage from '#lib/sections/layout/ContainerPage.svelte';
  import { scrollActiveItemIntoView } from '#lib/utils/attachments/scrollActiveItemIntoView.svelte.ts';
  import type { SeasonSwitcherProps } from './SeasonSwitcherProps.ts';

  const { label, entries }: SeasonSwitcherProps = $props();

  const labelId = $props.id();
</script>

<nav class="trakt-season-switcher no-wrap" aria-labelledby={labelId}>
  <ContainerPage>
    <div data-layout="grid">
      <div class="switcher-column" data-grid-column>
        <span id={labelId} class="switcher-label">{label}</span>
        <ul class="switcher-entries" role="list">
          {#each entries as entry (entry.href)}
            <li
              class="switcher-entry"
              {@attach scrollActiveItemIntoView(() => entry.isCurrent)}
            >
              <a
                class="switcher-link"
                href={resolve(entry.href)}
                aria-current={entry.isCurrent ? 'page' : undefined}
              >
                {entry.label}
              </a>
            </li>
          {/each}
        </ul>
      </div>
    </div>
  </ContainerPage>
</nav>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-season-switcher {
    background: var(--color-surface-recessed);
    font-size: var(--font-size-switcher);
    line-height: var(--line-height-switcher);

    // The strip lines up with the info column below it.
    .switcher-column {
      display: flex;
      min-width: 0;

      @include for-mobile {
        display: block;
      }

      @include summary-info-column;
    }

    .switcher-label {
      flex: none;
      margin-inline-end: var(--ni-10);
      color: var(--color-text-tertiary);
      font-family: var(--font-family-heading);
      text-transform: uppercase;

      @include for-mobile {
        display: block;
      }
    }

    // Held at a line's height, so the strip keeps its height while the entries load.
    .switcher-entries {
      @include scroll-strip;

      display: flex;
      flex: 1;
      min-width: 0;
      min-height: var(--line-height-switcher);
      list-style: none;

      // In place of the list's own margin and padding.
      @include focus-ring-room;
    }

    .switcher-entry {
      flex: none;
      padding-inline-end: var(--ni-10);

      &:last-child {
        padding-inline-end: var(--ni-0);
      }
    }

    .switcher-link {
      @include tinted-link-style(var(--color-accent));

      color: var(--color-text-help);

      &[aria-current='page'] {
        @include heavy-heading-font;

        color: var(--color-text-primary);
      }
    }
  }
</style>
