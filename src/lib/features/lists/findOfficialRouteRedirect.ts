import { toListLinks } from '#lib/features/lists/toListLinks.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { isPositiveIntegerText } from '#lib/utils/number/isPositiveIntegerText.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

type FindOfficialRouteRedirectParams = {
  param: string;
  summary: MediaListSummary;
  findOfficialId: (slug: string) => Promise<number | null>;
};

// The API answers a slug both kinds hold with the personal List, and an id with the List it names.
export async function findOfficialRouteRedirect({
  param,
  summary,
  findOfficialId,
}: FindOfficialRouteRedirectParams): Promise<string | undefined> {
  if (isPositiveIntegerText(param)) return toListLinks(summary)?.href;

  const officialId = await findOfficialId(param);
  return officialId == null ? undefined : UrlBuilder.lists.official(officialId);
}
