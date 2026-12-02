<script lang="ts">
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import { useUser } from '$lib/features/auth/stores/useUser.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import MediaListRow from '$lib/features/lists/components/MediaListRow.svelte';
  import { toListHref } from '$lib/features/lists/toListHref.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { BUILT_IN_LISTS } from './_internal/BUILT_IN_LISTS.ts';
  import type { ListsIndexRowsProps } from './ListsIndexRowsProps.ts';

  const KEYS = ['watchlist', 'favorites'] as const;

  const { builtIns, status, slug }: ListsIndexRowsProps = $props();

  const user = useUser().settings;
  const { watchlist, favorites } = $derived(builtIns);
  const rows = $derived({ watchlist: $watchlist, favorites: $favorites });
</script>

<div class="trakt-lists-index-rows">
  {#if $user}
    {@const owner = $user}
    {#each KEYS as key (key)}
      {@const { title, description, href } = BUILT_IN_LISTS[key]}
      <MediaListRow
        list={{
          name: title(),
          description: description(),
          type: key,
          user: owner,
          ...rows[key],
        }}
        href={href(slug)}
        avatarHref={UrlBuilder.dashboard()}
      />
    {/each}
  {/if}
  <hr class="lists-index-rule" />
  <div class="lists-index-personal" class:is-state={$status.kind !== 'ready'}>
    <StatusFrame status={$status} hasSpinner={false}>
      {#snippet empty()}
        <EmptyState>{m.text_lists_empty_personal()}</EmptyState>
      {/snippet}
      {#snippet children(lists)}
        {#each lists as list (list.id)}
          <MediaListRow
            {list}
            href={toListHref(list)}
            avatarHref={UrlBuilder.dashboard()}
          />
        {/each}
      {/snippet}
    </StatusFrame>
  </div>
</div>

<style lang="scss">
  .trakt-lists-index-rows {
    .lists-index-rule {
      margin: var(--ni-20) var(--ni-0) var(--ni-0);
      border: none;
      border-block-start: var(--border-thickness-xxs) solid var(--color-border);
    }

    // A row brings its own gap above; a state stands in for the rows, so it takes the same.
    .lists-index-personal.is-state {
      margin-block: var(--ni-20);
    }
  }
</style>
