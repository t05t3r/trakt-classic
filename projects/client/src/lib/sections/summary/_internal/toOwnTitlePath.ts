import { isSummarySlug } from '$lib/utils/url/isSummarySlug.ts';
import { isTraktSlug } from '$lib/utils/url/isTraktSlug.ts';
import { toUrl } from '$lib/utils/url/toUrl.ts';
import { type TitlePath, UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

const TRAKT_HOSTS: ReadonlySet<string> = new Set([
  'trakt.tv',
  'www.trakt.tv',
  'app.trakt.tv',
]);

const MOVIE_PATH = /^\/movies\/([^/]+)\/?$/;
const SHOW_PATH =
  /^\/shows\/([^/]+)(?:\/seasons\/(\d+)(?:\/episodes\/(\d+))?)?\/?$/;

const isTitleSlug = (slug: string | undefined): slug is string =>
  slug !== undefined && isTraktSlug(slug) && isSummarySlug(slug);

function toMoviePath(path: string): TitlePath | undefined {
  const slug = MOVIE_PATH.exec(path)?.at(1);
  return isTitleSlug(slug) ? UrlBuilder.movie(slug) : undefined;
}

function toShowPath(path: string): TitlePath | undefined {
  const [, slug, season, episode] = SHOW_PATH.exec(path) ?? [];
  if (!isTitleSlug(slug)) return undefined;
  if (!season) return UrlBuilder.show(slug);
  if (!episode) return UrlBuilder.season(slug, Number(season));

  return UrlBuilder.episode(slug, Number(season), Number(episode));
}

// Our path of the title a Trakt address leads to, without its query and hash.
export function toOwnTitlePath(href: string): TitlePath | undefined {
  const url = toUrl(href);
  if (!url || !TRAKT_HOSTS.has(url.host)) return undefined;

  return toMoviePath(url.pathname) ?? toShowPath(url.pathname);
}
