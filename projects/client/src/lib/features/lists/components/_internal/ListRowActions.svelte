<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import type { Pathname } from '$app/types';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import { useToasts } from '$lib/features/action-toast/stores/useToasts.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import type { ProgressListFilter } from '$lib/features/lists/ProgressListFilter.ts';
  import { copyToClipboard } from '$lib/utils/clipboard/copyToClipboard.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import IconLayoutList from '@tabler/icons-svelte/icons/layout-list';
  import IconShare2 from '@tabler/icons-svelte/icons/share-2';

  const { href, name, progress }: {
    href: Pathname;
    name: string;
    progress?: ProgressListFilter;
  } = $props();

  const { notify } = useToasts();

  // Typed as a Pathname, since resolve() rejects the union of paths UrlBuilder.progress returns.
  const progressHref: Pathname | undefined = $derived(
    progress && UrlBuilder.progress({ list: progress }),
  );

  const shareHint = m.button_label_share();
  const progressHint = m.button_label_view_watched_progress();

  const share = () =>
    copyToClipboard(new URL(resolve(href), page.url.origin).href).then(
      () => notify(m.text_lists_link_copied(), 'success'),
      () => notify(m.error_text_copy_link_failed()),
    );
</script>

<div class="trakt-list-row-actions">
  <button
    type="button"
    class="list-row-action list-row-share"
    aria-label={m.button_label_share_list({ name })}
    onclick={share}
    {@attach hint(() => ({ content: shareHint }))}
  >
    <IconShare2 class="list-row-action-glyph" aria-hidden="true" />
  </button>
  {#if progressHref}
    <a
      class="list-row-action list-row-progress"
      href={resolve(progressHref)}
      aria-label={m.button_label_view_list_watched_progress({ name })}
      {@attach hint(() => ({ content: progressHint }))}
    >
      <IconLayoutList class="list-row-action-glyph" aria-hidden="true" />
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
    gap: var(--icon-button-gap);
    align-items: center;
    block-size: var(--quick-icons-height-sm);

    .list-row-action {
      display: grid;
      place-items: center;
      block-size: 100%;
      padding: var(--ni-0);
      border: none;
      background: none;
      cursor: pointer;
    }

    .list-row-share {
      color: var(--color-accent-secondary);
    }

    .list-row-progress {
      color: var(--color-text-primary);
    }

    .list-row-progress-slot {
      inline-size: var(--icon-size-control);
    }

    :global(.list-row-action-glyph) {
      @include control-glyph;
    }
  }
</style>
