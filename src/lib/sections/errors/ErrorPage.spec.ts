import { follows } from '#test/beds/dom/follows.ts';
import { stubLocation } from '#test/beds/url/stubLocation.ts';
import { fireEvent, render, screen } from '@testing-library/svelte';
import type { ComponentProps } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import ErrorPage from './ErrorPage.svelte';

type ErrorPageProps = ComponentProps<typeof ErrorPage>;

const renderPage = (props: Partial<ErrorPageProps> = {}) =>
  render(ErrorPage, {
    props: { frame: 'shell', homeHref: '/dashboard', ...props },
  });

describe('section: ErrorPage', () => {
  it.each([
    {
      status: 429,
      title: 'Too many requests',
      help: 'Trakt is rate limiting you. Try again in a few minutes.',
    },
    {
      status: 404,
      title: 'Page not found',
      help: "That page doesn't exist, or the list is private.",
    },
    {
      status: 500,
      title: 'Something went wrong',
      help: 'Try again in a moment.',
    },
  ])('should explain a $status', ({ status, title, help }) => {
    renderPage({ status });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(title);
    expect(screen.getByText(help)).toBeVisible();
  });

  it.each([429, 404, 500])(
    'should show a %i as a number hidden from assistive technology',
    (status) => {
      renderPage({ status });

      expect(screen.getByText(String(status))).toHaveAttribute(
        'aria-hidden',
        'true',
      );
    },
  );

  it('should explain an error without a status in generic words and no number', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Something went wrong',
    );
    expect(screen.getByText('Try again in a moment.')).toBeVisible();
    expect(screen.queryByText(/^\d+$/)).toBeNull();
  });

  it("should show the help line it is given in place of the status's own", () => {
    renderPage({ status: 429, help: 'Your account could not be loaded.' });

    expect(screen.getByText('Your account could not be loaded.')).toBeVisible();
    expect(
      screen.queryByText(
        'Trakt is rate limiting you. Try again in a few minutes.',
      ),
    ).toBeNull();
  });

  it('should keep the dashboard link for a 429', () => {
    renderPage({ status: 429 });

    expect(screen.getByRole('link')).toHaveAttribute('href', '/dashboard');
  });

  it('should leave the dashboard link out when given no target', () => {
    renderPage({ status: 429, homeHref: undefined });

    expect(screen.queryByRole('link')).toBeNull();
  });

  it.each([
    { status: 429, label: 'a 429' },
    { status: 500, label: 'any other status' },
    { status: undefined, label: 'no status' },
  ])(
    'should offer Reload before the dashboard link for $label',
    ({ status }) => {
      renderPage({ status });

      const reload = screen.getByRole('button', { name: 'Reload' });
      const link = screen.getByRole('link', { name: 'Go to dashboard' });

      expect(follows(reload, link)).toBe(true);
    },
  );

  it('should offer no button for a 404', () => {
    renderPage({ status: 404 });

    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    { status: 404, variant: 'primary', label: 'the only action' },
    { status: 500, variant: 'text', label: 'after Reload' },
  ])(
    'should give the dashboard link the $variant look as $label',
    ({ status, variant }) => {
      renderPage({ status });

      expect(screen.getByRole('link', { name: 'Go to dashboard' }))
        .toHaveAttribute('data-variant', variant);
    },
  );

  it('should run the retry it is given', async () => {
    const location = stubLocation();
    const retry = vi.fn();
    renderPage({ status: 429, retry });

    await fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledOnce();
    expect(location.reload).not.toHaveBeenCalled();
  });

  it('should reload the page on Reload when given no retry', async () => {
    const location = stubLocation();
    renderPage({ status: 500 });

    await fireEvent.click(screen.getByRole('button', { name: 'Reload' }));

    expect(location.reload).toHaveBeenCalledOnce();
  });

  it('should name the page in the document title', () => {
    renderPage({ status: 404 });

    expect(document.title).toBe('Page not found · Trakt Classic');
  });
});
