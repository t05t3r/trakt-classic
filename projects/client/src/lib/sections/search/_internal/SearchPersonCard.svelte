<script lang="ts">
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import PosterCard from '$lib/components/media/PosterCard.svelte';
  import LazyImage from '$lib/features/image/components/LazyImage.svelte';
  import { toPersonChips } from '$lib/features/search/toPersonChips.ts';
  import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
  import { isEmpty } from '$lib/utils/array/isEmpty.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

  const { person }: { person: PersonSummary } = $props();

  const texts = $derived(toPersonChips(person, new Date()));
</script>

{#snippet image()}
  <LazyImage src={person.headshot.url.thumb} alt="" kind="poster" />
{/snippet}

{#snippet chips()}
  {#each texts as text, index (index)}
    <CaptionTag color="generic">{text}</CaptionTag>
  {/each}
{/snippet}

<PosterCard
  media={{ type: 'person', name: person.name }}
  href={UrlBuilder.people(person.slug)}
  {image}
  chips={isEmpty(texts) ? undefined : chips}
/>
