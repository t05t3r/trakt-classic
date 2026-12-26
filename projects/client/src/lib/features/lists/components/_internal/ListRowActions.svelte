<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Pathname } from '$app/types';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import type { ProgressListFilter } from '$lib/features/lists/ProgressListFilter.ts';
  import ShareButton from '$lib/features/share/components/ShareButton.svelte';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import IconLayoutList from '@tabler/icons-svelte/icons/layout-list';

  const { href, name, progress }: {
    href: Pathname;
    name: string;
    progress?: ProgressListFilter;
  } = $props();

  // Typed as a Pathname, since resolve() rejects the union of paths UrlBuilder.progress returns.
  const progressHref: Pathname | undefined = $derived(
    progress && UrlBuilder.progress({ list: progress }),
  );

  const progressHint = m.button_label_view_watched_progress();
</script>

<div class="trakt-list-row-actions">
  <ShareButton {href} label={m.button_label_share_list({ name })} />
  {#if progressHref}
    <a
      class="list-row-progress"
      href={resolve(progressHref)}
      aria-label={m.button_label_view_list_watched_progress({ name })}
      {@attach hint(() => ({ content: progressHint }))}
    >
      <IconLayoutList class="list-row-progress-glyph" aria-hidden="true" />
    </a>
  {:else}
    <!-- Holds the link's place, so Share keeps its column on every row. -->
    <span class="list-row-progress-slot" aria-hidden="true"></span>
  {/if}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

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
      @include icon-control-glyph;
    }
  }
</style>
