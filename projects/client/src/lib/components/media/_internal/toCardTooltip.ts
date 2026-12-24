import type { Hint } from '$lib/components/tooltip/Hint.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { episodeSxeLabel } from '$lib/utils/intl/episodeSxeLabel.ts';
import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
import type { PosterCardMedia } from '../PosterCardProps.ts';

function toTitleWithYear(title: string, year?: number): string {
  if (year == null) return title;
  return m.tooltip_text_title_year({ title, year });
}

function toMediaTooltip(media: PosterCardMedia): Hint {
  switch (media.type) {
    case 'movie':
    case 'show':
      return { content: toTitleWithYear(media.title, media.year) };
    case 'season':
      return {
        content: toTitleWithYear(media.show, media.showYear),
        detail: seasonLabel(media.number),
      };
    case 'episode':
      return {
        content: toTitleWithYear(media.show, media.showYear),
        detail: m.tooltip_text_episode_sxe_title({
          sxe: episodeSxeLabel(media),
          title: media.title,
        }),
      };
    case 'person':
      return { content: media.name };
  }
}

// The line is one more dimmer one, under the media's own.
export function toCardTooltip(
  media: PosterCardMedia,
  line?: string,
): Hint {
  const tooltip = toMediaTooltip(media);
  if (!line) return tooltip;

  const detail = [tooltip.detail, line].filter(Boolean).join('\n');
  return { ...tooltip, detail };
}
