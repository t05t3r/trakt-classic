<script lang="ts">
  import CaptionTag from '#lib/components/badges/CaptionTag.svelte';
  import CountButton from '#lib/components/buttons/CountButton.svelte';
  import ListRow from '#lib/components/lists/ListRow.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconVersions from '@tabler/icons-svelte/icons/versions';
  import ListRowActions from './_internal/ListRowActions.svelte';
  import ListOwner from './ListOwner.svelte';
  import ListPosterFan from './ListPosterFan.svelte';
  import ListSocialStats from './ListSocialStats.svelte';
  import type { MediaListRowProps } from './MediaListRowProps.ts';

  const { list, href, progress, avatarHref, tags: ownerTags, rank }: MediaListRowProps = $props();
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
  <CountButton count={list.count} unit="items" label={m.text_lists_items()} {href} hasWord>
    {#snippet glyph()}<IconVersions />{/snippet}
  </CountButton>
  {#if list.likeCount !== undefined}
    <ListSocialStats counts={list} variant="row" />
  {/if}
{/snippet}

{#snippet actions()}
  {#if href}
    <ListRowActions {href} name={list.name} {progress} count={list.count} />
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
