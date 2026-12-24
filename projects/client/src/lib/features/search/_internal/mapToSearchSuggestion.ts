import { toListLinks } from '$lib/features/lists/toListLinks.ts';
import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import type { MediaSearchHit } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { countText } from '$lib/utils/formatting/number/countText.ts';
import { toTranslatedGenre } from '$lib/utils/formatting/string/toTranslatedGenre.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { SearchSuggestion } from '../SearchSuggestion.ts';
import { toPersonChips } from '../toPersonChips.ts';

const GENRE_LIMIT = 3;

export type SuggestionHit =
  | MediaSearchHit
  | { type: 'person'; person: PersonSummary }
  | { type: 'list'; list: MediaListSummary };

function mapMedia(hit: MediaSearchHit): SearchSuggestion {
  const { media, href } = toMediaCard<'movie' | 'show'>(hit);
  const { key, poster, genres } = hit.type === 'movie' ? hit.movie : hit.show;

  return {
    key,
    kind: hit.type,
    href,
    title: media.title,
    year: media.year,
    image: poster.url.thumb,
    chips: genres
      .slice(0, GENRE_LIMIT)
      .map((genre) => toTranslatedGenre(genre)),
  };
}

function mapPerson(person: PersonSummary, today: Date): SearchSuggestion {
  const { key, slug, name, headshot } = person;

  return {
    key,
    kind: 'person',
    href: UrlBuilder.people(slug),
    title: name,
    image: headshot.url.thumb,
    chips: toPersonChips(person, today),
  };
}

function toOwner({ type, user }: MediaListSummary): SearchSuggestion['owner'] {
  if (type === 'official' || !user.slug) return undefined;

  return { name: toDisplayableName(user), slug: user.slug };
}

function mapList(list: MediaListSummary): SearchSuggestion | undefined {
  const links = toListLinks(list);
  if (!links) return undefined;

  return {
    key: list.key,
    kind: list.type === 'official' ? 'official' : 'list',
    href: links.href,
    title: list.name,
    image: list.posters.at(0)?.url.thumb,
    owner: toOwner(list),
    chips: [countText.of({ count: list.count, unit: 'items' })],
  };
}

// Gives none for a List with no link, since every row is one.
export function mapToSearchSuggestion(
  hit: SuggestionHit,
  today: Date,
): SearchSuggestion | undefined {
  switch (hit.type) {
    case 'person':
      return mapPerson(hit.person, today);
    case 'list':
      return mapList(hit.list);
    default:
      return mapMedia(hit);
  }
}
