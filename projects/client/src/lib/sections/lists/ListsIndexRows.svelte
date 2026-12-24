<script lang="ts">
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import { useUser } from '$lib/features/auth/stores/useUser.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { BUILT_IN_LISTS } from '$lib/features/lists/BUILT_IN_LISTS.ts';
  import MediaListRow from '$lib/features/lists/components/MediaListRow.svelte';
  import { toBuiltInListRow } from '$lib/features/lists/toBuiltInListRow.ts';
  import { toListLinks } from '$lib/features/lists/toListLinks.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import ListRowsFrame from '$lib/features/lists/components/ListRowsFrame.svelte';
  import type { ListsIndexRowsProps } from './ListsIndexRowsProps.ts';

  const KEYS = ['watchlist', 'favorites'] as const;

  const { builtIns, status, slug }: ListsIndexRowsProps = $props();

  const user = useUser().settings;
  const { watchlist, favorites } = $derived(builtIns);
  const rows = $derived({ watchlist: $watchlist, favorites: $favorites });
</script>

{#snippet lead()}
  {#if $user}
    {#each KEYS as key (key)}
      {@const { title, description, href, tagColor } = BUILT_IN_LISTS[key]}
      {#snippet tags()}
        <CaptionTag color={tagColor}>{title()}</CaptionTag>
      {/snippet}
      <MediaListRow
        list={{
          ...toBuiltInListRow({ key, user: $user, row: rows[key] }),
          description: description(),
          type: key,
        }}
        href={href(slug)}
        progress={key}
        avatarHref={UrlBuilder.dashboard()}
        {tags}
      />
    {/each}
  {/if}
  <hr class="lists-index-rule" />
{/snippet}

{#snippet row(list: MediaListSummary, index: number)}
  {@const links = toListLinks(list)}
  <MediaListRow
    {list}
    href={links?.href}
    progress={links?.progress}
    avatarHref={UrlBuilder.dashboard()}
    rank={index + 1}
  />
{/snippet}

<ListRowsFrame
  status={$status}
  empty={m.text_lists_empty_personal()}
  {lead}
  {row}
/>

<style lang="scss">
  .lists-index-rule {
    margin: var(--ni-20) var(--ni-0) var(--ni-0);
    border: none;
    border-block-start: var(--border-thickness-xxs) solid var(--color-border);
  }
</style>
