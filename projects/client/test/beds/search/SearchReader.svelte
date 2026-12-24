<script lang="ts">
  import { useRecentSearches } from '$lib/features/search/stores/useRecentSearches.ts';
  import { useSearchType } from '$lib/features/search/stores/useSearchType.ts';

  const { type, setType } = useSearchType();
  const { recent, add } = useRecentSearches();

  const pick = () => {
    setType('people');
    add({ term: 'silo', type: 'people' });
  };
</script>

<button type="button" onclick={pick}>
  Type {$type}, recent {$recent.map(({ term }) => term).join() || 'none'}
</button>
