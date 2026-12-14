<script lang="ts">
  import BoxOfficePage from '$lib/sections/discover/BoxOfficePage.svelte';
  import DiscoverPagedPage from '$lib/sections/discover/DiscoverPagedPage.svelte';
  import RecommendationsPage from '$lib/sections/discover/RecommendationsPage.svelte';
  import type { LayoutProps } from './$types';

  const { data, children }: LayoutProps = $props();
</script>

<!-- Mounted here, so a move between two lists of one composer keeps its page. -->
{#if data.view.kind === 'recommendations'}
  <RecommendationsPage view={data.view} />
{:else if data.view.kind === 'boxoffice'}
  <BoxOfficePage view={data.view} />
{:else}
  <DiscoverPagedPage view={data.view} />
{/if}
{@render children()}
