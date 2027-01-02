import type { Page } from '@playwright/test';
import { appTest } from './appTest.ts';

const WIDTHS = [1440, 375];

// Each page with a heading only its data brings, except `/requests`, which reads nothing.
const PAGES = {
  '/dashboard': '1x01 Freedom Day',
  '/calendars': 'Heretic',
  '/calendars/movies': 'Heretic',
  '/movies/trending': 'The Matrix',
  '/movies/popular': 'The Matrix',
  '/movies/anticipated': 'Heretic',
  '/movies/boxoffice': 'The Matrix',
  '/movies/recommendations': 'Heretic',
  '/movies/watched/weekly': 'The Matrix',
  '/movies/favorited/weekly': 'The Matrix',
  '/shows/trending': 'Devs',
  '/shows/popular': 'Devs',
  '/shows/anticipated': 'Devs',
  '/shows/recommendations': 'Silo',
  '/shows/watched/weekly': 'Devs',
  '/shows/favorited/weekly': 'Devs',
  '/movies/heretic-2024': 'Hugh Grant',
  '/movies/heretic-2024/people': 'Hugh Grant',
  '/movies/heretic-2024/comments': 'Shout by Harry Du Bois',
  '/movies/heretic-2024/lists': 'Heretics only',
  '/shows/silo': 'Rebecca Ferguson',
  '/shows/silo/people': 'Rebecca Ferguson',
  '/shows/silo/comments': 'Shout by Harry Du Bois',
  '/shows/silo/lists': 'Silos',
  '/shows/silo/seasons/1': "Holston's Pick",
  '/shows/silo/seasons/1/people': 'Rebecca Ferguson',
  '/shows/silo/seasons/1/comments': 'Shout by Harry Du Bois',
  '/shows/silo/seasons/1/lists': 'Silos',
  '/shows/silo/seasons/1/episodes/1': 'Rebecca Ferguson',
  '/shows/silo/seasons/1/episodes/1/people': 'Rebecca Ferguson',
  '/shows/silo/seasons/1/episodes/1/comments': 'Shout by Harry Du Bois',
  '/shows/silo/seasons/1/episodes/1/lists': 'Silos',
  '/comments/420': 'Shout by Harry Du Bois',
  '/people/matt-damon': 'The Odyssey',
  '/users/me/history': '1x01 Freedom Day',
  '/users/me/ratings': '1x01 Freedom Day',
  '/users/me/watchlist': 'The Batman',
  '/users/me/favorites': 'Heretic',
  '/users/me/progress': '1x01 Freedom Day',
  '/users/me/progress/dropped': 'Devs',
  '/users/me/lists': 'My personal list',
  '/users/harry_du_bois/lists/digitally-released-series': 'Heretic',
  '/lists/official/heretic-collection': 'The Matrix',
  '/users/me/liked-lists': 'Digitally Released Series',
  '/users/me/liked-lists/official': 'Heretic Collection',
  '/users/me/collaborations': 'Precinct 41 Movie Nights',
  '/search?query=silo': 'Silo',
  '/search/lists?query=silo': 'Digitally Released Series',
  '/search/people?query=hugh': 'Hugh Grant',
  '/requests': 'Per minute',
};

const heading = (page: Page, name: string) =>
  page.getByRole('main').getByRole('heading', { name }).first();

for (const width of WIDTHS) {
  appTest.describe(`at ${width}`, () => {
    appTest.use({ viewport: { width, height: 900 } });

    for (const [path, name] of Object.entries(PAGES)) {
      appTest(`should open ${path}`, async ({ page, expectPage }) => {
        await page.goto(path);
        await expectPage(heading(page, name));
      });
    }

    appTest('should open the Login Page signed out', async ({ page, context, expectPage }) => {
      await context.clearCookies();
      await page.goto('/');
      await expectPage(page.getByRole('link', { name: 'Sign in with Trakt' }));
    });
  });
}

appTest('should go from page to page by links', async ({ page, expectPage }) => {
  const follow = async (link: string, name: string) => {
    await page.getByRole('link', { name: link, exact: true }).first().click();
    await expectPage(heading(page, name));
  };

  await page.goto('/dashboard');
  await follow('Movies', 'The Matrix');
  await follow('Heretic', 'Hugh Grant');
  await follow('Shows', 'Devs');
  await follow('Silo', 'Rebecca Ferguson');
  await follow('Calendar', '6 November Wednesday');
  await follow('Dashboard', 'Hello, Harry Du Bois');
  await follow('Progress', 'Dropped');
});
