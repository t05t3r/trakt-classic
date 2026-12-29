import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ExtendedUserSettingsResponseMock } from '$mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { OTHER_USER_PROFILE } from '$mocks/data/users/OTHER_USER_PROFILE.ts';
import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { serveUserSettings } from '$test/beds/auth/serveUserSettings.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { expectOneSection } from '$test/beds/dom/expectOneSection.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import type { UserCoverChoice } from './UserCoverChoice.ts';
import UserCoverPage from './UserCoverPage.svelte';

const COVER = MovieMatrixMappedMock.cover.url.full;

const children = createRawSnippet(() => ({
  render: () => '<section>Stats toolbar</section>',
}));

const renderPage = async (
  coverChoice: UserCoverChoice = { selected: 'lists' },
) => {
  const { container, userLoaded } = renderComponent(UserCoverPage, {
    props: { cover: COVER, coverChoice, children },
  });
  await userLoaded;

  return container;
};

describe('component: UserCoverPage', () => {
  it("should title the cover with the signed-in user's name", async () => {
    await renderPage();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /^Harry Du Bois$/,
    );
  });

  it('should draw the cover image it is given', async () => {
    const container = await renderPage();

    expect(container.querySelector(`img[src="${COVER}"]`)).toHaveAttribute(
      'data-position',
      'cover',
    );
  });

  it('should mark the selected profile tab as the current page', async () => {
    await renderPage();

    expect(
      screen.getByRole('link', { current: 'page' }),
    ).toHaveTextContent('Lists');
  });

  it('should render its children after the cover', async () => {
    await renderPage();

    const cover = assertDefined(
      screen.getByRole('heading', { level: 1 }).closest('section'),
    );
    const toolbar = screen.getByText('Stats toolbar');
    expect(follows(cover, toolbar)).toBe(true);
    expect(cover).not.toContainElement(toolbar);
  });

  it('should name its section between the cover and its children when it is given a name', async () => {
    const { userLoaded } = renderComponent(UserCoverPage, {
      props: {
        cover: COVER,
        coverChoice: { selected: 'lists' },
        hiddenHeading: 'Lists',
        children,
      },
    });
    await userLoaded;

    const section = screen.getByRole('heading', { level: 2 });
    expect(section).toHaveAccessibleName('Lists');
    expect(follows(screen.getByRole('heading', { level: 1 }), section))
      .toBe(true);
    expect(follows(section, screen.getByText('Stats toolbar'))).toBe(true);
  });

  it('should skip no heading level down to its section before the settings land', async () => {
    const settings = holdRequest({ method: 'get', url: USER_SETTINGS_URL });
    renderComponent(UserCoverPage, {
      props: {
        cover: COVER,
        coverChoice: { selected: 'lists' },
        hiddenHeading: 'Lists',
        children,
      },
    });
    await settings.requested;

    expectOneSection('Lists');
  });

  it('should name no section when it is given no name', async () => {
    await renderPage();

    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  });

  it("should label the cover private when the user's profile is private", async () => {
    serveUserSettings({
      ...ExtendedUserSettingsResponseMock,
      user: { ...ExtendedUserSettingsResponseMock.user, private: true },
    });
    await renderPage();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Harry Du Bois Private',
    );
  });

  it('should draw the fade on the own cover when it is asked for', async () => {
    const container = await renderPage({ selected: 'lists', hasFade: true });

    expect(container.querySelector('.cover-shade')).not.toBeNull();
  });

  describe("an owner's cover", () => {
    it("should title the cover with the owner's name over the subtitle it is given, under no profile tabs", async () => {
      const container = await renderPage({
        owner: OTHER_USER_PROFILE,
        subtitle: 'Official List',
      });

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        /^Kim Kitsuragi$/,
      );
      expect(screen.getByText('Official List')).toBeInTheDocument();
      expect(container.querySelector('.trakt-user-cover')).not.toHaveClass(
        'has-tabs',
      );
      expect(screen.queryByRole('link')).toBeNull();
    });

    it.each([
      { name: 'private', isPrivate: true, title: /^Kim Kitsuragi Private$/ },
      { name: 'public', isPrivate: false, title: /^Kim Kitsuragi$/ },
    ])(
      'should label the cover private only for a private owner: $name',
      async ({ isPrivate, title }) => {
        await renderPage({
          owner: { ...OTHER_USER_PROFILE, private: isPrivate },
        });

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
          title,
        );
      },
    );

    it("should draw the owner's avatar, not the signed-in user's", async () => {
      const container = await renderPage({ owner: OTHER_USER_PROFILE });
      const avatar = (url: string) =>
        container.querySelector(`img[src="${url}"]`);

      expect(avatar(OTHER_USER_PROFILE.avatar.url)).not.toBeNull();
      expect(avatar(ExtendedUserSettingsMappedMock.avatar.url)).toBeNull();
    });

    it('should draw the cover image and render its children after the cover', async () => {
      const container = await renderPage({ owner: OTHER_USER_PROFILE });

      expect(container.querySelector(`img[src="${COVER}"]`)).not.toBeNull();
      const cover = assertDefined(
        screen.getByRole('heading', { level: 1 }).closest('section'),
      );
      const toolbar = screen.getByText('Stats toolbar');
      expect(follows(cover, toolbar)).toBe(true);
      expect(cover).not.toContainElement(toolbar);
    });
  });
});
