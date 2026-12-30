<script lang="ts">
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import PosterGrid from '$lib/components/media/PosterGrid.svelte';
  import MessageWithBold from '$lib/components/text/MessageWithBold.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import UserGridCard from '$lib/features/media-card/components/UserGridCard.svelte';
  import { toFavoritedInput } from '$lib/features/media-card/toFavoritedInput.ts';
  import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
  import type { KnownForTitle } from '$lib/features/people/toKnownForTitles.ts';
  import type { Snippet } from 'svelte';

  const { status }: { status: SectionStatus<ReadonlyArray<KnownForTitle>> } =
    $props();

  const toLines = (year: Snippet | undefined, role: Snippet | undefined) => {
    if (year && role) return [year, role] as const;

    const line = year ?? role;
    return line && ([line] as const);
  };
</script>

{#snippet title()}
  <MessageWithBold message={m.text_person_known_for()} />
{/snippet}

{#snippet card({ media, role }: KnownForTitle)}
  {#snippet yearLine()}
    {media.year}
  {/snippet}
  {#snippet roleLine()}
    <span class="known-for-role ellipsis">{role}</span>
  {/snippet}
  <UserGridCard
    card={toListItemCard(toFavoritedInput({ item: media }))}
    isFaded={false}
    lines={toLines(media.year ? yearLine : undefined, role ? roleLine : undefined)}
  />
{/snippet}

{#if status.kind !== 'empty'}
  <SectionState header={{ title }} {status}>
    {#snippet children(titles)}
      <PosterGrid items={titles} key={({ key }) => key} item={card} />
    {/snippet}
  </SectionState>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .known-for-role {
    @include clipped-inline-box;
  }
</style>
