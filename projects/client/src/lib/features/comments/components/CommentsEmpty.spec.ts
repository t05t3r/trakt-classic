import { goto } from '$app/navigation';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { COMMENT_LANGUAGE_STORAGE_KEY } from '$mocks/data/comments/COMMENT_LANGUAGE_STORAGE_KEY.ts';
import { SHOW_PATH } from '$mocks/data/navigation/SHOW_PATH.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { render, screen } from '@testing-library/svelte';
import type { ComponentProps } from 'svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import CommentsEmpty from './CommentsEmpty.svelte';

function renderEmpty(
  language: ComponentProps<typeof CommentsEmpty>['language'],
) {
  const fallback = mountElement('section');
  return {
    fallback,
    ...render(CommentsEmpty, { props: { language, fallback } }),
  };
}

const box = (container: HTMLElement) =>
  container.querySelector('.trakt-empty-state')?.textContent?.trim();

const link = () => screen.getByRole('link', { name: 'Show all languages' });

describe('component: CommentsEmpty', () => {
  beforeEach(() => openAt(SHOW_PATH));

  it.each(
    [
      { language: 'en', name: 'English' },
      { language: 'fr', name: 'French' },
      { language: 'zh', name: 'Chinese' },
    ] as const,
  )(
    'should say there are none in $name and offer every language',
    ({ language, name }) => {
      const { container } = renderEmpty(language);

      expect(box(container))
        .toBe(`No comments in ${name} yet. Show all languages`);
      expect(link()).toBeVisible();
    },
  );

  it('should say there are none, with no link, once every language is shown', () => {
    const { container } = renderEmpty('all');

    expect(box(container)).toBe('No comments yet.');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it.each([
    { from: '', to: '?language=all' },
    { from: '?language=de', to: '?language=all' },
    {
      from: '?comments=recent&language=de&page=3',
      to: '?comments=recent&language=all',
    },
  ])('should link $from to $to', ({ from, to }) => {
    openAt(`${SHOW_PATH}${from}`);
    renderEmpty('de');

    expect(link()).toHaveAttribute('href', `${SHOW_PATH}${to}`);
  });

  it('should replace the history entry, and move neither the scroll nor the focus', () => {
    renderEmpty('en');

    expect(link()).toHaveAttribute('data-sveltekit-replacestate');
    expect(link()).toHaveAttribute('data-sveltekit-noscroll');
    expect(link()).toHaveAttribute('data-sveltekit-keepfocus');
  });

  it('should store no pick when pressed', () => {
    safeLocalStorage.setItem(COMMENT_LANGUAGE_STORAGE_KEY, 'fr');
    renderEmpty('fr');
    link().addEventListener('click', (event) => event.preventDefault());

    link().click();

    expect(safeLocalStorage.getItem(COMMENT_LANGUAGE_STORAGE_KEY)).toBe('fr');
    expect(goto).not.toHaveBeenCalled();
  });

  it('should hand the focus to its fallback when the pressed link leaves', () => {
    const { fallback, unmount } = renderEmpty('en');
    link().addEventListener('click', (event) => event.preventDefault());

    link().focus();
    link().click();
    unmount();

    expect(fallback).toHaveFocus();
  });
});
