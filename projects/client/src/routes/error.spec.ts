import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import AppError from './(app)/+error.svelte';
import RootError from './+error.svelte';

describe('component: route error pages', () => {
  it.each([
    { page: 'app', component: AppError, href: '/dashboard' },
    { page: 'root', component: RootError, href: '/' },
  ])(
    'should lead the $page error page to $href',
    ({ component, href }) => {
      render(component);

      expect(screen.getByRole('link', { name: 'Go to dashboard' }))
        .toHaveAttribute('href', href);
    },
  );
});
