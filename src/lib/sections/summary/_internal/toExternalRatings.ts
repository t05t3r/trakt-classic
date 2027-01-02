import imdbLogo from '#lib/assets/ratings/imdb.svg';
import letterboxdLogo from '#lib/assets/ratings/letterboxd.svg';
import metacriticHighLogo from '#lib/assets/ratings/metacritic-high.svg';
import metacriticLowLogo from '#lib/assets/ratings/metacritic-low.svg';
import metacriticMediumLogo from '#lib/assets/ratings/metacritic-medium.svg';
import rtAudienceFreshLogo from '#lib/assets/ratings/rt-audience-fresh.svg';
import rtAudienceRottenLogo from '#lib/assets/ratings/rt-audience-rotten.svg';
import rtCriticFreshLogo from '#lib/assets/ratings/rt-critic-fresh.svg';
import rtCriticRottenLogo from '#lib/assets/ratings/rt-critic-rotten.svg';
import tmdbLogo from '#lib/assets/ratings/tmdb.svg';
import { languageTag } from '#lib/features/i18n/languageTag.ts';
import * as m from '#lib/features/i18n/messages.ts';
import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
import type { MediaRating } from '#lib/requests/models/MediaRating.ts';
import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
import { toHumanNumber } from '#lib/utils/formatting/number/toHumanNumber.ts';
import { toIMDBRating } from '#lib/utils/formatting/number/toIMDBRating.ts';
import { toLetterboxdRating } from '#lib/utils/formatting/number/toLetterboxdRating.ts';
import { toPercentage } from '#lib/utils/formatting/number/toPercentage.ts';
import {
  type RottenTomatoRating,
  toRottenCriticRating,
} from '#lib/utils/formatting/number/toRottenCriticRating.ts';

export type MetascoreBand = 'high' | 'medium' | 'low';

type RatingLogo = Readonly<{ url: ImageUrl; width: number; height: number }>;

export type ExternalRatingItem = {
  key: 'imdb' | 'tmdb' | 'rt-critic' | 'rt-audience' | 'metacritic' | 'letterboxd' | 'mal';
  label: string;
  value: string;
  caption?: string;
  url?: HttpsUrl | Nil;
  band?: MetascoreBand;
  logo?: RatingLogo;
};

type Items = ReadonlyArray<ExternalRatingItem>;

type ExternalRatings = Omit<MediaRating, 'trakt'>;

const TMDB_MAX_RATING = 10;
const METASCORE_HIGH = 75;
const METASCORE_MEDIUM = 40;

const votesOf = (votes: number | Nil) =>
  votes == null ? undefined : toHumanNumber(votes, languageTag());

type Freshness = Exclude<RottenTomatoRating, 'unrated'>;

const freshnessOf = (score: number): Freshness =>
  toRottenCriticRating(score) === 'fresh' ? 'fresh' : 'rotten';

// Each SVG's own size, which the img's attributes reserve before it loads.
const IMDB_LOGO: RatingLogo = { url: imdbLogo, width: 64, height: 32 };
// Its viewBox is 185.04 by 133.4; the attributes take whole pixels.
const TMDB_LOGO: RatingLogo = { url: tmdbLogo, width: 185, height: 133 };
const LETTERBOXD_LOGO: RatingLogo = {
  url: letterboxdLogo,
  width: 500,
  height: 500,
};
const RT_SIZE: Omit<RatingLogo, 'url'> = { width: 80, height: 80 };
const METACRITIC_SIZE: Omit<RatingLogo, 'url'> = { width: 40, height: 40 };

const RT_CRITIC_LOGOS: Readonly<Record<Freshness, RatingLogo>> = {
  fresh: { url: rtCriticFreshLogo, ...RT_SIZE },
  rotten: { url: rtCriticRottenLogo, ...RT_SIZE },
};

const RT_AUDIENCE_LOGOS: Readonly<Record<Freshness, RatingLogo>> = {
  fresh: { url: rtAudienceFreshLogo, ...RT_SIZE },
  rotten: { url: rtAudienceRottenLogo, ...RT_SIZE },
};

const METACRITIC_LOGOS: Readonly<Record<MetascoreBand, RatingLogo>> = {
  high: { url: metacriticHighLogo, ...METACRITIC_SIZE },
  medium: { url: metacriticMediumLogo, ...METACRITIC_SIZE },
  low: { url: metacriticLowLogo, ...METACRITIC_SIZE },
};

const toMetascoreBand = (rating: number): MetascoreBand => {
  if (rating >= METASCORE_HIGH) return 'high';
  if (rating >= METASCORE_MEDIUM) return 'medium';
  return 'low';
};

const imdbOf = ({ imdb }: ExternalRatings): Items =>
  imdb
    ? [
        {
          key: 'imdb',
          label: m.text_rating_source_imdb(),
          value: toIMDBRating(imdb.rating, languageTag()),
          caption: votesOf(imdb.votes),
          url: imdb.url,
          logo: IMDB_LOGO,
        },
      ]
    : [];

const tmdbOf = ({ tmdb }: ExternalRatings): Items =>
  tmdb?.votes
    ? [
        {
          key: 'tmdb',
          label: m.text_rating_source_tmdb(),
          value: toPercentage(tmdb.rating / TMDB_MAX_RATING, languageTag()),
          caption: votesOf(tmdb.votes),
          url: tmdb.url,
          logo: TMDB_LOGO,
        },
      ]
    : [];

const rottenCriticOf = ({ rotten }: ExternalRatings): Items =>
  rotten?.critic == null
    ? []
    : [
        {
          key: 'rt-critic',
          label: m.text_rating_source_rt(),
          value: toPercentage(rotten.critic, languageTag()),
          caption: m.text_rating_source_rt_critics(),
          url: rotten.url,
          logo: RT_CRITIC_LOGOS[freshnessOf(rotten.critic)],
        },
      ];

const rottenAudienceOf = ({ rotten }: ExternalRatings): Items =>
  rotten?.audience == null
    ? []
    : [
        {
          key: 'rt-audience',
          label: m.text_rating_source_rt(),
          value: toPercentage(rotten.audience, languageTag()),
          caption: m.text_rating_source_rt_audience(),
          url: rotten.url,
          logo: RT_AUDIENCE_LOGOS[freshnessOf(rotten.audience)],
        },
      ];

const metascoreOf = ({ metascore }: ExternalRatings): Items => {
  if (!metascore) return [];

  const band = toMetascoreBand(metascore.rating);

  return [
    {
      key: 'metacritic',
      label: m.text_rating_source_metacritic(),
      value: toGroupedNumber(metascore.rating, languageTag()),
      band,
      url: metascore.url,
      logo: METACRITIC_LOGOS[band],
    },
  ];
};

const letterboxdOf = ({ letterboxd }: ExternalRatings): Items =>
  letterboxd
    ? [
        {
          key: 'letterboxd',
          label: m.text_rating_source_letterboxd(),
          value: toLetterboxdRating(letterboxd.rating, languageTag()),
          caption: votesOf(letterboxd.votes),
          url: letterboxd.url,
          logo: LETTERBOXD_LOGO,
        },
      ]
    : [];

const malOf = ({ mal }: ExternalRatings): Items =>
  mal
    ? [
        {
          key: 'mal',
          label: m.text_rating_source_mal(),
          value: toIMDBRating(mal.rating, languageTag()),
          caption: votesOf(mal.votes),
          url: mal.url,
        },
      ]
    : [];

const SOURCES = [
  imdbOf,
  tmdbOf,
  rottenCriticOf,
  rottenAudienceOf,
  metascoreOf,
  letterboxdOf,
  malOf,
];

export function toExternalRatings(rating: ExternalRatings): ReadonlyArray<ExternalRatingItem> {
  return SOURCES.flatMap((source) => source(rating));
}
