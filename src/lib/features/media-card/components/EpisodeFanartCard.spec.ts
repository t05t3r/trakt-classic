import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { ShowSiloLastEpisodeMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloLastEpisodeMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { SILO_FIRST_EPISODE } from '$mocks/data/summary/shows/silo/SILO_FIRST_EPISODE.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { captionTagColors } from '$test/beds/media-card/captionTagColors.ts';
import { captionTags } from '$test/beds/media-card/captionTags.ts';
import { captionTextOutsideTags } from '$test/beds/media-card/captionTextOutsideTags.ts';
import { fanartCardOf } from '$test/beds/media-card/fanartCardOf.ts';
import { showLineOf } from '$test/beds/media-card/showLineOf.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import EpisodeFanartCard from './EpisodeFanartCard.svelte';
import type { EpisodeFanartCardProps } from './EpisodeFanartCardProps.ts';

// Silo's 1x01 is the episode the viewer rated, with a 10.
const RATED_EPISODE = SILO_FIRST_EPISODE;

// The list icon renders only once the device layout is known.
const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

async function renderCard(props: Partial<EpisodeFanartCardProps> = {}) {
  const { container, userLoaded } = renderComponent(EpisodeFanartCard, {
    props: {
      show: ShowSiloMappedMock,
      episode: ShowSiloLastEpisodeMappedMock,
      ...props,
    },
  });
  await userLoaded;
  return fanartCardOf(container);
}

describe('component: EpisodeFanartCard', () => {
  beforeEach(() => setLayout('desktop'));

  it("should rate the card's own episode from its percentage", async () => {
    stubClientRects();
    const card = await renderCard({ episode: RATED_EPISODE });
    const button = await within(card).findByRole('button', {
      name: /^\d+%/,
    });

    await userEvent.hover(button);
    await waitFor(() =>
      expect(button).toHaveAccessibleDescription('Change your rating')
    );
    await userEvent.click(button);

    expect(await screen.findByRole('dialog', { name: 'Rate this episode' }))
      .toHaveAttribute('data-side', 'bottom');
  });

  it('should title the card with the episode, linked to its page, and no show line', async () => {
    const card = await renderCard();

    const title = assertDefined(card.querySelector('h3'));
    expect(title).toHaveTextContent('1x10 Outside');
    expect(title.querySelector('a')).toHaveAttribute(
      'href',
      '/shows/silo/seasons/1/episodes/10',
    );
    expect(showLineOf(card)).toBeNull();
  });

  it("should set the episode's screenshot, named after its show and number", async () => {
    await renderCard();

    expect(screen.getByRole('img', { name: 'Silo 1x10 screenshot' }))
      .toBeInTheDocument();
  });

  it('should caption the card with the air time after the type, and no runtime, by default', async () => {
    const card = await renderCard();

    expect(captionTags(card)).toEqual(['Season Finale', '30 Jun 2023 01:00']);
  });

  it("should add the episode's runtime last, on the generic colour, when asked", async () => {
    const card = await renderCard({ withRuntime: true });

    expect(captionTags(card)).toEqual([
      'Season Finale',
      '30 Jun 2023 01:00',
      '45m',
    ]);
    expect(captionTagColors(card).at(-1)).toBe('generic');
  });

  it.each([
    { runtime: 34, tag: '34m' },
    { runtime: 94, tag: '1h 34m' },
  ])('should write a runtime of $runtime minutes as $tag', async (
    { runtime, tag },
  ) => {
    const card = await renderCard({
      withRuntime: true,
      episode: { ...ShowSiloLastEpisodeMappedMock, runtime },
    });

    expect(captionTags(card).at(-1)).toBe(tag);
  });

  it("should fall back to the show's runtime when the episode has none", async () => {
    const card = await renderCard({
      withRuntime: true,
      show: { ...ShowSiloMappedMock, runtime: 60 },
      episode: { ...ShowSiloLastEpisodeMappedMock, runtime: NaN },
    });

    expect(captionTags(card).at(-1)).toBe('1h');
  });

  it.each([
    { state: 'neither is known', episode: NaN, show: NaN },
    { state: 'it is 0', episode: 0, show: 60 },
  ])('should leave the runtime out when $state', async (runtimes) => {
    const card = await renderCard({
      withRuntime: true,
      show: { ...ShowSiloMappedMock, runtime: runtimes.show },
      episode: { ...ShowSiloLastEpisodeMappedMock, runtime: runtimes.episode },
    });

    expect(captionTags(card)).toEqual(['Season Finale', '30 Jun 2023 01:00']);
  });

  it.each([
    { state: 'unknown', airDate: MAX_DATE },
    { state: 'invalid', airDate: new Date(NaN) },
  ])('should leave an $state air date out', async ({ airDate }) => {
    const card = await renderCard({
      withRuntime: true,
      episode: { ...ShowSiloLastEpisodeMappedMock, airDate },
    });

    expect(captionTags(card)).toEqual(['Season Finale', '45m']);
  });

  it('should leave the caption empty with no type to show, no air date and no runtime', async () => {
    const card = await renderCard({
      withRuntime: true,
      show: { ...ShowSiloMappedMock, runtime: NaN },
      episode: {
        ...ShowSiloLastEpisodeMappedMock,
        type: 'standard',
        airDate: MAX_DATE,
        runtime: NaN,
      },
    });

    expect(captionTags(card)).toEqual([]);
  });

  it("should seat the tags with nothing between them, so a tag's own end margin is the whole gap", async () => {
    const card = await renderCard({ withRuntime: true });

    expect(captionTags(card)).toHaveLength(3);
    expect(captionTextOutsideTags(card)).toBe('');
  });

  it("should show the episode's show line on phones only when asked", async () => {
    const card = await renderCard({ showLine: 'phone' });

    expect(showLineOf(card)).toHaveTextContent('Silo');
    expect(card).toHaveAttribute('data-show-line', 'phone');
  });
});
