import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { server } from '$mocks/server.ts';
import SignedInPage from '$test/beds/auth/SignedInPage.svelte';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { screen, within } from '@testing-library/svelte';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

describe('section: AccountBox', () => {
  it.each([
    {
      failure: 'fails to load',
      answer: notFound,
      title: 'Something went wrong',
      text: 'Your Trakt account could not be loaded. Try again in a moment.',
      number: null,
    },
    {
      failure: 'is rate-limited',
      answer: rateLimited(),
      title: 'Too many requests',
      text: 'Trakt is rate limiting you. Try again in a few minutes.',
      number: '429',
    },
  ])(
    'should explain why when the user $failure',
    async ({ answer, title, text, number }) => {
      server.use(http.get(USER_SETTINGS_URL, answer));
      renderComponent(SignedInPage, { props: {} });

      const alert = await screen.findByRole('alert');

      expect(within(alert).getByRole('heading', { level: 1 }))
        .toHaveTextContent(title);
      expect(alert).toHaveTextContent(text);
      expect(within(alert).queryByText(/^\d+$/)?.textContent ?? null)
        .toBe(number);
      expect(document.title).toBe(`${title} · Trakt Classic`);
    },
  );

  it('should offer no way out of the alert but Retry', async () => {
    failOnce(USER_SETTINGS_URL);
    renderComponent(SignedInPage, { props: {} });

    const alert = await screen.findByRole('alert');

    expect(within(alert).getByRole('button', { name: 'Retry' }))
      .toBeInTheDocument();
    expect(within(alert).queryByRole('link')).toBeNull();
  });

  it("should hold the alert in the page's main landmark", async () => {
    failOnce(USER_SETTINGS_URL);
    renderComponent(SignedInPage, { props: {} });

    const alert = await screen.findByRole('alert');

    expect(screen.getByRole('main')).toContainElement(alert);
  });
});
