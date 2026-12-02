<script lang="ts">
  import { resolve } from '$app/paths';
  import Pill from '$lib/components/badges/Pill.svelte';
  import ListRow from '$lib/components/lists/ListRow.svelte';
  import PosterStack from '$lib/components/media/PosterStack.svelte';
  import MessageWithBold from '$lib/components/text/MessageWithBold.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import LazyImage from '$lib/features/image/components/LazyImage.svelte';
  import { dedupe } from '$lib/utils/array/dedupe.ts';
  import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';
  import type { MediaListRowProps } from './MediaListRowProps.ts';

  const { list, href, avatarHref, variant }: MediaListRowProps = $props();

  // The fan keys its posters by image, which a list may repeat and a show shares with its episodes.
  const fan = $derived(dedupe((poster) => poster.url.thumb, list.posters));
</script>

{#snippet byOwner()}
  <MessageWithBold
    message={m.text_lists_by({ name: toDisplayableName(list.user) })}
  />
{/snippet}

{#snippet officialOwner()}
  <Pill>{m.text_lists_official_owner()}</Pill>
{/snippet}

{#snippet posters()}
  <PosterStack items={fan} key={(poster) => poster.url.thumb}>
    {#snippet poster(entry)}
      <LazyImage src={entry.url.thumb} alt="" kind="poster" />
    {/snippet}
  </PosterStack>
{/snippet}

{#snippet avatarImage()}
  <LazyImage src={list.user.avatar.url} alt="" kind="avatar" />
{/snippet}

{#snippet avatar()}
  {#if avatarHref}
    <!-- A placeholder avatar drops the image that carries an alt, so the link carries the name. -->
    <a
      class="media-list-row-avatar-link"
      href={resolve(avatarHref)}
      aria-label={toDisplayableName(list.user)}
    >
      {@render avatarImage()}
    </a>
  {:else}
    {@render avatarImage()}
  {/if}
{/snippet}

<ListRow
  name={list.name}
  {href}
  owner={list.type === 'official' ? officialOwner : byOwner}
  description={list.description}
  count={list.count}
  {posters}
  {avatar}
  {variant}
/>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .media-list-row-avatar-link {
    position: relative;
    display: block;
    border-radius: var(--border-radius-round);

    // Drawn inside the box, round as the avatar that clips it.
    @include inset-focus-ring;
  }
</style>
