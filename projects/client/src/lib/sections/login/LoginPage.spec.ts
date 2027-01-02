import {
  recordRequest,
  requestStats,
} from '$lib/features/request-stats/requestLog.ts';
import { render, screen } from '@testing-library/svelte';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import LoginPage from './LoginPage.svelte';

describe('component: LoginPage', () => {
  it('should name the page in the document title', () => {
    render(LoginPage, { props: { returnTo: '/dashboard', error: null } });

    expect(document.title).toBe('Sign in · Trakt Classic');
  });

  it('should announce a failed sign-in once, as a failure line', () => {
    render(LoginPage, { props: { returnTo: '/dashboard', error: 'denied' } });

    const line = screen.getByRole('alert');

    expect(line).toHaveTextContent('Sign-in was cancelled on Trakt.');
    expect(line).toHaveClass('trakt-failure-line');
  });

  it("should show Trakt's not-endorsed disclaimer, linking Trakt to trakt.tv", () => {
    render(LoginPage, { props: { returnTo: '/dashboard', error: null } });

    const link = screen.getByRole('link', { name: 'Trakt' });

    expect(link).toHaveAttribute('href', 'https://trakt.tv');
    expect(link.closest('p')).toHaveTextContent(
      /^Trakt Classic uses Trakt but is not endorsed or certified by Trakt\.$/,
    );
  });

  it('should forget the requests logged before the Session ended', async () => {
    recordRequest({ method: 'GET', status: 200 });
    recordRequest({ method: 'POST', status: 429 });

    render(LoginPage, { props: { returnTo: '/dashboard', error: null } });

    expect(await firstValueFrom(requestStats))
      .toMatchObject({ reads: 0, writes: 0, limited: 0 });
  });
});
