import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import type { MediaResultRow } from '$lib/features/search/stores/useSearchResults.ts';
import type { MediaSearchHit } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { SearchHereticMappedMock } from '$mocks/data/search/mapped/SearchHereticMappedMock.ts';
import { SearchSiloMappedMock } from '$mocks/data/search/mapped/SearchSiloMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { captionTag } from '$test/beds/badges/captionTag.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { cornerTags } from '$test/beds/media/cornerTags.ts';
import { describeRowFlags } from '$test/beds/media-card/describeRowFlags.ts';
import { describe, expect, it } from 'vitest';
import SearchMediaCard from './SearchMediaCard.svelte';

const HERETIC = assertDefined(SearchHereticMappedMock.at(0));
const SILO = assertDefined(SearchSiloMappedMock.at(0));

async function renderCard(
  entry: MediaSearchHit,
  flags: Partial<Pick<MediaResultRow, 'isFaded' | 'droppedAt'>> = {},
) {
  const { container, userLoaded } = renderComponent(SearchMediaCard, {
    props: {
      row: { entry, card: toListItemCard(entry), isFaded: false, ...flags },
    },
  });
  await userLoaded;

  return container;
}

describe('component: SearchMediaCard', () => {
  it.each([
    { name: "a movie's runtime", hit: HERETIC, caption: '1h 51m' },
    { name: "a show's episode count", hit: SILO, caption: '15 episodes' },
  ])("should tag the art's corner with $name alone", async (
    { hit, caption },
  ) => {
    const container = await renderCard(hit);

    expect(cornerTags(container)).toEqual([caption]);
    expect(captionTag(caption)).toHaveAttribute('data-color', 'generic');
  });

  it('should draw no corner tag for a movie with no runtime', async () => {
    const container = await renderCard({
      type: 'movie',
      movie: { ...MovieHereticMappedMock, runtime: NaN },
    });

    expect(cornerTags(container)).toEqual([]);
  });

  describeRowFlags('.trakt-poster-card', (flags) => renderCard(SILO, flags));
});
