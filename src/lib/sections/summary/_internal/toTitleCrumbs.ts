import type { SegmentBarProps } from '#lib/components/link/SegmentBarProps.ts';
import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

// The title, linked to its page, then its year as plain text.
export function toTitleCrumbs({
  type,
  slug,
  title,
  year,
}: PersonCredit['media']): SegmentBarProps['links'] {
  return [
    { label: title, href: UrlBuilder.title({ type, slug }) },
    ...(year == null ? [] : [{ label: String(year) }]),
  ];
}
