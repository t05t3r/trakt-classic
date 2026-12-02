import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { ExtendedUserSettingsResponseMock } from '$mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { server } from '$mocks/server.ts';
import { USER_NAV_LINKS } from '$mocks/data/navigation/USER_NAV_LINKS.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { menuLinkRows } from '$test/beds/menus/menuLinkRows.ts';
import { isMenuRowChecked } from '$test/beds/subnav/isMenuRowChecked.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { fireEvent, screen, within } from '@testing-library/svelte';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import ProfileMenu from './ProfileMenu.svelte';

const MENU_NAME = "harrier_dubois's menu";

const trigger = () => screen.getByRole('button', { name: MENU_NAME });

const triggerImages = () =>
  Array.from(trigger().querySelectorAll('img')).map((img) =>
    img.getAttribute('src')
  );

const avatarTier = () =>
  trigger().querySelector('[data-tier]')?.getAttribute('data-tier');

// Every page's row; Sign Out, a button, holds no menu row.
const pageRows = () =>
  menuLinkRows(screen.getByRole('menu', { name: MENU_NAME }));

// The trigger takes the username's name once the signed-in user has loaded.
const renderProfileMenu = async () => {
  renderComponent(ProfileMenu, { props: {} });
  await screen.findByRole('button', { name: MENU_NAME });
};

describe('component: ProfileMenu', () => {
  it("should link each row to the signed-in user's page", async () => {
    await renderProfileMenu();

    await fireEvent.click(trigger());

    expect(
      within(screen.getByRole('menu', { name: MENU_NAME }))
        .getAllByRole('menuitem')
        .map((row) => [row.textContent?.trim(), row.getAttribute('href')]),
    ).toEqual([
      ...USER_NAV_LINKS,
      ['Watchlist', '/users/me/watchlist'],
      ['Sign Out', null],
    ]);
  });

  it("should mark the current page's row in the accent, with no check", async () => {
    openAt('/users/tequila_sunset/history');
    await renderProfileMenu();

    await fireEvent.click(trigger());

    const rows = pageRows().map((row) => [
      row.textContent?.trim(),
      isMenuRowChecked(row),
      glyphClasses(row),
    ]);
    expect(rows).toEqual([
      ['History', true, []],
      ['Progress', false, []],
      ['Ratings', false, []],
      ['Lists', false, []],
      ['Watchlist', false, []],
    ]);
  });

  it("should mark no row on another user's page", async () => {
    openAt('/users/sorry_cop/history');
    await renderProfileMenu();

    await fireEvent.click(trigger());

    const rows = pageRows()
      .map((row) => [row.textContent?.trim(), isMenuRowChecked(row)]);
    expect(rows).toEqual([
      ['History', false],
      ['Progress', false],
      ['Ratings', false],
      ['Lists', false],
      ['Watchlist', false],
    ]);
  });

  it('should turn its chevron up while its menu is open', async () => {
    await renderProfileMenu();
    const chevron = trigger().querySelector('.tabler-icon-chevron-down');
    const expanded = () => [
      trigger().getAttribute('aria-expanded'),
      chevron?.closest('[aria-expanded]') === trigger(),
      chevron?.classList.contains('trakt-icon-expander'),
    ];
    const closed = expanded();

    await fireEvent.click(trigger());

    expect([closed, expanded()]).toEqual([
      ['false', true, true],
      ['true', true, true],
    ]);
  });

  it('should sign out through a POST form to the logout endpoint', async () => {
    await renderProfileMenu();

    await fireEvent.click(trigger());

    const signOut = screen.getByRole('menuitem', { name: 'Sign Out' });
    const form = signOut.closest('form');

    expect(signOut).toHaveAttribute('type', 'submit');
    expect(form).toHaveAttribute('role', 'none');
    expect(form).toHaveAttribute('method', 'post');
    expect(form).toHaveAttribute('action', '/auth/logout');
  });

  it("should show the signed-in user's username and avatar on the trigger", async () => {
    await renderProfileMenu();

    expect(await within(trigger()).findByText('harrier_dubois'))
      .toBeInTheDocument();
    expect(triggerImages()).toEqual([
      PLACEHOLDERS.avatar,
      ExtendedUserSettingsMappedMock.avatar.url,
    ]);
  });

  it("should put the visible username in the trigger's accessible name", async () => {
    renderComponent(ProfileMenu, { props: {} });

    const name = await screen.findByText('harrier_dubois');
    const button = screen.getByRole('button');

    expect(button).toContainElement(name);
    expect(button).toHaveAccessibleName(
      expect.stringContaining('harrier_dubois'),
    );
  });

  it('should name the trigger Profile menu while the user loads', async () => {
    const settings = holdRequest({ method: 'get', url: USER_SETTINGS_URL });
    renderComponent(ProfileMenu, { props: {} });

    await settings.requested;

    expect(screen.getByRole('button')).toHaveAccessibleName('Profile menu');
  });

  it("should ring a VIP user's avatar as VIP", async () => {
    await renderProfileMenu();

    expect(avatarTier()).toBe('vip');
  });

  it("should ring a regular user's avatar as regular", async () => {
    server.use(
      http.get(USER_SETTINGS_URL, () =>
        HttpResponse.json({
          ...ExtendedUserSettingsResponseMock,
          user: {
            ...ExtendedUserSettingsResponseMock.user,
            vip: false,
            vip_ep: false,
          },
        })),
    );
    await renderProfileMenu();

    expect(avatarTier()).toBe('regular');
  });
});
