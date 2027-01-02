<script lang="ts">
  import PersonPage from '#lib/sections/summary/PersonPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<PersonPage slug={params.slug} />
