<script lang="ts">
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import ListRow from '$lib/components/lists/ListRow.svelte';
  import ItemCountStat from '$lib/components/stats/ItemCountStat.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListRowActions from './_internal/ListRowActions.svelte';
  import ListOwner from './ListOwner.svelte';
  import ListPosterFan from './ListPosterFan.svelte';
  import ListSocialStats from './ListSocialStats.svelte';
  import type { MediaListRowProps } from './MediaListRowProps.ts';

  const {
    list,
    href,
    progress,
    avatarHref,
    tags: ownerTags,
    rank,
  }: MediaListRowProps = $props();

  // An empty list, or a Built-in whose count is not known, has no progress to view.
  const progressShown = $derived((list.count ?? 0) > 0 ? progress : undefined);
</script>

{#snippet owner()}
  <ListOwner user={list.user} {avatarHref} />
{/snippet}

{#snippet tags()}
  {#if list.type === 'official'}
    <CaptionTag>{m.text_lists_official_owner()}</CaptionTag>
  {/if}
  {#if list.privacy === 'private'}
    <CaptionTag color="generic">{m.text_private()}</CaptionTag>
  {/if}
  {@render ownerTags?.()}
{/snippet}

{#snippet stats()}
  <ItemCountStat itemCount={list.count} labelShown="tablet" />
  {#if list.likeCount !== undefined}
    <ListSocialStats counts={list} labelShown="tablet" />
  {/if}
{/snippet}

{#snippet actions()}
  {#if href}
    <ListRowActions {href} name={list.name} progress={progressShown} />
  {/if}
{/snippet}

{#snippet posters()}
  <ListPosterFan posters={list.posters} count={list.count} />
{/snippet}

<ListRow
  name={list.name}
  {href}
  {tags}
  {owner}
  description={list.description}
  {posters}
  {rank}
  {stats}
  actions={href ? actions : undefined}
/>
