import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import AppError from './(app)/+error.svelte';
import RootError from './+error.svelte';

const PAGES = [
  { page: 'app', component: AppError, href: '/dashboard' },
  { page: 'root', component: RootError, href: '/' },
] as const;

describe('component: route error pages', () => {
  it.each(PAGES)(
    'should lead the $page error page to $href',
    ({ component, href }) => {
      render(component);

      expect(screen.getByRole('link', { name: 'Go to dashboard' }))
        .toHaveAttribute('href', href);
    },
  );

  it.each(PAGES)(
    'should lead there from the $page error page without a full page load',
    ({ component }) => {
      render(component);

      const link = screen.getByRole('link', { name: 'Go to dashboard' });
      expect(link.closest('[data-sveltekit-reload]')).toBeNull();
    },
  );
});
