<script lang="ts">
  import { resolve } from '$app/paths';
  import CaptionDateTag from '#lib/components/badges/CaptionDateTag.svelte';
  import CaptionTag from '#lib/components/badges/CaptionTag.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import OwnListTag from '#lib/features/lists/components/OwnListTag.svelte';
  import type { SearchSuggestion } from '#lib/features/search/SearchSuggestion.ts';
  import type { SearchPanelRowProps } from './SearchPanelRowProps.ts';

  const { row, target, onopen }: SearchPanelRowProps = $props();

  const KIND_LABELS: Readonly<Record<SearchSuggestion['kind'], () => string>> = {
    movie: m.tag_text_movie,
    show: m.tag_text_show,
    person: m.tag_text_person,
    list: m.tag_text_list,
    official: m.text_lists_official_owner,
  };

  // A middle click opens a tab and fires no click.
  const onAuxClick = (event: MouseEvent) => {
    if (event.button === 1) onopen?.();
  };
</script>

<a
  id={target.id}
  class={['trakt-search-panel-row', target.class]}
  href={resolve(row.href)}
  onclick={() => onopen?.()}
  onauxclick={onAuxClick}
>
  <div class="search-row-image">
    <LazyImage
      src={row.image}
      alt=""
      kind={row.kind === 'person' ? 'person' : 'poster'}
    />
  </div>
  <div class="search-row-text">
    <div class="search-row-title">
      <span class="search-row-name">{row.title}</span>
      {#if row.year}
        <span class="search-row-year">{row.year}</span>
      {/if}
    </div>
    <div class="search-row-tags">
      <CaptionTag>{KIND_LABELS[row.kind]()}</CaptionTag>
      {#if row.birthday}
        <CaptionDateTag date={row.birthday} pattern="d MMM" swap={false} />
      {/if}
      {#if row.owner}
        <CaptionTag color="light">{row.owner.name}</CaptionTag>
        <OwnListTag owner={row.owner.slug} />
      {/if}
      {#each row.chips as chip, index (index)}
        <CaptionTag color="generic">{chip}</CaptionTag>
      {/each}
    </div>
  </div>
</a>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-search-panel-row {
    // On the title alone: an underline on the row would run under the year and the tags.
    @include inherited-link-style('.search-row-name');

    display: flex;
    align-items: center;
    gap: var(--ni-12);
    margin-inline: var(--ni-neg-10);
    padding: var(--ni-5) var(--ni-10);
    border-radius: var(--border-radius-l);

    .search-row-image {
      flex: none;
      width: var(--search-result-poster-width);
    }

    .search-row-text {
      flex: 1;
      min-width: var(--ni-0);
    }

    .search-row-title {
      font-family: var(--font-family-heading);
      font-size: var(--font-size-card-title);
      font-weight: var(--font-weight-heading);
      overflow-wrap: anywhere;
    }

    .search-row-year {
      // Chromium drops the space before an inline year from the link's accessible name.
      display: inline-block;
      margin-inline-start: var(--ni-4);
      color: var(--color-text-muted);
      font-size: var(--font-size-text);
      font-weight: var(--font-weight-body);
    }

    .search-row-tags {
      display: flex;
      flex-wrap: wrap;
      margin-block-start: var(--ni-5);
    }
  }
</style>
