<script lang="ts">
  import type { Snippet } from 'svelte';
  import { useRecentSearches } from './stores/useRecentSearches.ts';
  import { useSearchType } from './stores/useSearchType.ts';

  const { children }: { children: Snippet } = $props();

  // A store lives in the context of its first caller, so calling both here gives the siblings below one of each.
  useSearchType();
  useRecentSearches();
</script>

{@render children()}
