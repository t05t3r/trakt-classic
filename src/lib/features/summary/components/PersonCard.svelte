<script lang="ts">
  import PosterCard from '#lib/components/media/PosterCard.svelte';
  import type { PosterCardProps } from '#lib/components/media/PosterCardProps.ts';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import type { TitlePerson } from '#lib/features/summary/PeopleGroup.ts';
  import type { CreditOrigin } from '#lib/requests/models/CreditOrigin.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

  const {
    person,
    from,
  }: {
    person: TitlePerson;
    from: CreditOrigin;
  } = $props();

  const episodes = $derived(
    person.episodeCount === undefined
      ? undefined
      : countText.of({ count: person.episodeCount, unit: 'episodes' }),
  );

  const lines = $derived.by((): PosterCardProps['lines'] => {
    if (!person.role) return episodes ? [episodesLine] : undefined;
    return episodes ? [roleLine, episodesLine] : [roleLine];
  });
</script>

{#snippet image()}
  <LazyImage src={person.headshot.url.thumb} alt="" kind="person" />
{/snippet}

{#snippet roleLine()}
  <span class="person-line ellipsis">{person.role}</span>
{/snippet}

{#snippet episodesLine()}
  <span class="person-line ellipsis">{episodes}</span>
{/snippet}

<PosterCard
  media={{ type: 'person', name: person.name }}
  href={UrlBuilder.people(person.key, from)}
  tooltipLine={[person.role, episodes].filter(Boolean).join('\n')}
  {image}
  {lines}
/>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .person-line {
    @include clipped-inline-box;
  }
</style>
