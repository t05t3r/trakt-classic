import { expectOneSearch } from '$test/beds/search/expectOneSearch.ts';
import SearchReadersHost from '$test/beds/search/SearchReadersHost.svelte';
import { render } from '@testing-library/svelte';
import { describe, it } from 'vitest';

describe('component: SearchProvider', () => {
  it('should share one type and one Recent between two siblings', async () => {
    render(SearchReadersHost);

    await expectOneSearch();
  });
});
