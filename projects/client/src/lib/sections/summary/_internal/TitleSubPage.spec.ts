import type { Title } from '$lib/features/summary/stores/useTitle.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { expectSmallPhoneCorner } from '$test/beds/summary/expectSmallPhoneCorner.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import TitleSubPageHost from '$test/beds/summary/TitleSubPageHost.svelte';
import { screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';

const CURRENT = 'Shout by Tim';

const HERETIC: Title = {
  type: 'movie',
  address: HERETIC_ADDRESS,
  entry: MovieHereticMappedMock,
  collection: undefined,
};

const SILO: Title = {
  type: 'show',
  address: SILO_ADDRESS,
  entry: ShowSiloMappedMock,
};

const setLayout = fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop });

const renderFrame = () =>
  renderComponent(TitleSubPageHost, {
    props: { title: HERETIC, current: CURRENT },
  });

const content = () => screen.getByText('The content');

beforeEach(() => {
  setLayout('desktop');
});

describe('section: TitleSubPage', () => {
  it("should name the current page ahead of the title's own page title in the document title", async () => {
    renderFrame();

    await waitFor(() =>
      expect(document.title)
        .toBe('Shout by Tim: Heretic (2024) · Trakt Classic')
    );
  });

  it("should name its section by the current page, between the title's name and the content", async () => {
    const { rerender } = renderFrame();
    const section = screen.getByRole('heading', { level: 2 });

    expect(section).toHaveAccessibleName('Shout by Tim');
    expect(follows(screen.getByRole('heading', { level: 1 }), section))
      .toBe(true);
    expect(follows(section, content())).toBe(true);

    await rerender({ title: HERETIC, current: 'Review by Tim' });

    expect(section).toHaveAccessibleName('Review by Tim');
  });

  it('should hold no band for a page with no toolbar', async () => {
    const { container } = renderFrame();
    await findBreadcrumb();

    expect(container.querySelector('#info-wrapper')).not.toHaveClass(
      'has-band',
    );
  });

  it('should draw the small rating corner on the phone poster alone', async () => {
    renderFrame();

    await expectSmallPhoneCorner();
  });

  it('should mark no sidebar entry for a page whose entry is not current', async () => {
    renderFrame();

    const entry = await screen.findByRole('link', { name: 'All comments' });

    expect(entry).toHaveAttribute('href', '/comments/1');
    expect(entry).not.toHaveAttribute('aria-current');
  });

  it('should keep the content when a crumb lands, and start it anew for another title', async () => {
    const { rerender } = renderFrame();
    const before = content();

    await rerender({
      title: { ...HERETIC, collection: OfficialListSummaryMappedMock },
      current: CURRENT,
    });

    expect(await findBreadcrumb())
      .toHaveTextContent(OfficialListSummaryMappedMock.name);
    expect(content()).toBe(before);

    await rerender({ title: SILO, current: CURRENT });

    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveTextContent(ShowSiloMappedMock.title);
    expect(content()).not.toBe(before);
  });
});
