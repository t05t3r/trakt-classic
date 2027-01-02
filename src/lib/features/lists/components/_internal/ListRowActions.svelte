<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import ShareButton from '#lib/features/share/components/ShareButton.svelte';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import IconLayoutList from '@tabler/icons-svelte/icons/layout-list';
  import type { ListRowActionsProps } from './ListRowActionsProps.ts';

  const { href, name, progress, count }: ListRowActionsProps = $props();

  // A list not known to hold items has no progress to view.
  const progressHref = $derived(
    progress && count ? UrlBuilder.progress({ list: progress }) : undefined,
  );
  const isProgressAwaited = $derived(progress !== undefined && count === undefined);

  const progressHint = m.button_label_view_watched_progress();
</script>

<div class="trakt-list-row-actions">
  <ShareButton {href} label={m.button_label_share_list({ name })} />
  {#if progressHref}
    <a
      class="list-row-progress"
      href={progressHref}
      aria-label={m.button_label_view_list_watched_progress({ name })}
      {@attach hint(() => ({ content: progressHint }))}
    >
      <IconLayoutList class="list-row-progress-glyph" aria-hidden="true" />
    </a>
  {:else if isProgressAwaited}
    <!-- Holds the link's place, so Share does not jump as the count lands. -->
    <span class="list-row-progress-slot" aria-hidden="true"></span>
  {/if}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-list-row-actions {
    display: flex;
    align-items: center;
    block-size: var(--quick-icons-height-sm);

    .list-row-progress,
    .list-row-progress-slot {
      @include icon-control;
    }

    .list-row-progress {
      color: var(--color-text-primary);

      @include for-mouse {
        &:hover {
          @include icon-control-raised;
        }
      }
    }

    :global(.list-row-progress-glyph) {
      @include control-glyph;
    }
  }
</style>
