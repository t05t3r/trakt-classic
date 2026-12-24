<script lang="ts">
  import SearchProvider from '$lib/features/search/SearchProvider.svelte';
  import SearchReader from './SearchReader.svelte';
</script>

<SearchProvider>
  <SearchReader />
  <SearchReader />
</SearchProvider>
