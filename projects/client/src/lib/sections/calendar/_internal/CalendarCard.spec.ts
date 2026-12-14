import { toCalendarCard } from '$lib/features/calendar/toCalendarCard.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { REMOVE_FREEDOM_DAY } from '$mocks/data/media-actions/REMOVE_FREEDOM_DAY.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { SILO_CALENDAR_EPISODE } from '$test/beds/calendar/SILO_CALENDAR_EPISODE.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { emulateHydrated } from '$test/beds/hydration/emulateHydrated.ts';
import { fadeCells } from '$test/beds/media/fadeCells.ts';
import { describeRowFade } from '$test/beds/media-card/describeRowFade.ts';
import { captionLine } from '$test/beds/media-card/captionLine.ts';
import { captionTagColors } from '$test/beds/media-card/captionTagColors.ts';
import { captionTags } from '$test/beds/media-card/captionTags.ts';
import { captionTextOutsideTags } from '$test/beds/media-card/captionTextOutsideTags.ts';
import { waitFor, within } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import CalendarCard from './CalendarCard.svelte';

// The list icon renders only once the device layout is known.
const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

const SILO_LOGO = assertDefined(SILO_CALENDAR_EPISODE.show.logo).url.medium;

type CardProps = { entry: CalendarEntry; isFaded: boolean };

async function renderContainer({ entry, isFaded }: CardProps) {
  const { container, userLoaded } = renderComponent(CalendarCard, {
    props: { card: toCalendarCard(entry), isFaded },
  });
  await userLoaded;

  return container;
}

async function renderCard(props: CardProps) {
  const container = await renderContainer(props);

  return assertDefined(fadeCells(container).at(0));
}

describe('component: CalendarCard', () => {
  beforeEach(() => setLayout('desktop'));

  describeRowFade(({ isFaded }) =>
    renderContainer({ entry: SILO_CALENDAR_EPISODE, isFaded })
  );

  it("should tag an episode with its type, its air time and its show's network, in that order", async () => {
    emulateHydrated();

    const card = await renderCard({
      entry: SILO_CALENDAR_EPISODE,
      isFaded: false,
    });

    await waitFor(() =>
      expect(captionTags(card)).toEqual([
        'Series Premiere',
        '12:00',
        'Apple TV+',
      ])
    );
    expect(captionTagColors(card)).toEqual([null, 'accent', 'generic']);
  });

  it("should seat the episode's tags with nothing between them, so a tag's own end margin is the whole gap", async () => {
    emulateHydrated();

    const card = await renderCard({
      entry: SILO_CALENDAR_EPISODE,
      isFaded: false,
    });

    await waitFor(() => expect(captionTags(card)).toHaveLength(3));
    expect(captionTextOutsideTags(card)).toBe('');
  });

  it("should leave a show with no network out of the episode's tags", async () => {
    emulateHydrated();

    const card = await renderCard({
      entry: {
        ...SILO_CALENDAR_EPISODE,
        show: { ...SILO_CALENDAR_EPISODE.show, network: null },
      },
      isFaded: false,
    });

    await waitFor(() =>
      expect(captionTags(card)).toEqual(['Series Premiere', '12:00'])
    );
  });

  it('should give a movie no tags', async () => {
    const card = await renderCard({
      entry: movieOn(3, '2026-07-09'),
      isFaded: false,
    });

    expect(card.querySelector('.caption')).toBeNull();
  });

  it.each([
    { side: 'east', zone: 'Asia/Tokyo', time: '21:00' },
    { side: 'west', zone: 'America/New_York', time: '08:00' },
  ])(
    "should show the air time in the viewer's zone, $side of UTC, once the page has hydrated, as plain text",
    async ({ zone, time }) => {
      setTimeZone(zone);

      const card = await renderCard({
        entry: SILO_CALENDAR_EPISODE,
        isFaded: false,
      });
      expect(captionTags(card)).toEqual(['Series Premiere', 'Apple TV+']);

      emulateHydrated();

      await waitFor(() =>
        expect(captionTags(card)).toEqual([
          'Series Premiere',
          time,
          'Apple TV+',
        ])
      );
      expect(within(captionLine(card)).queryByRole('button')).toBeNull();
    },
  );

  it("should give the strip only the watch and list icons, the list on the card's own episode", async () => {
    const card = await renderCard({
      entry: SILO_CALENDAR_EPISODE,
      isFaded: false,
    });

    await settledButton(REMOVE_FREEDOM_DAY, card);
    expect(card.querySelectorAll('.trakt-quick-icon')).toHaveLength(2);
    expect(
      within(card).getByRole('button', {
        name: 'Add or remove "Freedom Day" from lists',
      }),
    ).toBeInTheDocument();
    expect(card.querySelector('.trakt-community-rating')).toBeNull();
  });

  it("should dim the art under the show's logo, set inside the art link", async () => {
    const card = await renderCard({
      entry: SILO_CALENDAR_EPISODE,
      isFaded: false,
    });

    expect(card.querySelector('.trakt-fanart-card'))
      .toHaveAttribute('data-variant', 'logo');
    expect(card.querySelector('a.fanart-link .media-logo img'))
      .toHaveAttribute('src', SILO_LOGO);
  });
});
