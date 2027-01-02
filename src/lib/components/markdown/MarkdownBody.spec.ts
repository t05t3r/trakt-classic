import type { ResolvedPathname } from '$app/types';
import { mountElement } from '#test/beds/dom/mountElement.ts';
import { commentResponse } from '#test/beds/request/commentResponse.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import MarkdownBody from './MarkdownBody.svelte';

const MARKDOWN = commentResponse({ id: 1, variant: 'markdown' }).comment;
const XSS = commentResponse({ id: 1, variant: 'xss' }).comment;

function renderMarkdown(markdown: string, isRevealed?: boolean) {
  return render(MarkdownBody, { props: { markdown, isRevealed } });
}

function showSpoiler() {
  return screen.queryByRole('button', { name: 'Show spoiler' });
}

describe('MarkdownBody', () => {
  it('should render strong and emphasis', () => {
    renderMarkdown(MARKDOWN);

    expect(screen.getByText('Strong').tagName).toBe('STRONG');
    expect(screen.getByText('emphasis').tagName).toBe('EM');
  });

  it('should render a list', () => {
    renderMarkdown(MARKDOWN);

    expect(screen.getAllByRole('listitem').map((item) => item.textContent))
      .toEqual(['first', 'second']);
  });

  it('should number an ordered list', () => {
    const { container } = renderMarkdown('1. first\n2. second');

    expect(container.querySelector('ol')).toHaveTextContent('firstsecond');
  });

  it('should set a blank line apart as a new paragraph', () => {
    const { container } = renderMarkdown('one\n\ntwo');

    expect([...container.querySelectorAll('p')].map((p) => p.textContent))
      .toEqual(['one', 'two']);
  });

  it('should break a line at a single newline', () => {
    const { container } = renderMarkdown('one\ntwo');

    const paragraph = container.querySelector('p');

    expect(paragraph?.querySelectorAll('br')).toHaveLength(1);
    expect(paragraph).toHaveTextContent('onetwo');
  });

  it('should render a heading as a bold paragraph', () => {
    const { container } = renderMarkdown('# A title');

    expect(container.querySelector('h1')).not.toBeInTheDocument();
    expect(container.querySelector('p > strong')).toHaveTextContent('A title');
  });

  it.each(['http://trakt.tv/', 'https://trakt.tv/'])(
    'should render a link to %s',
    (href) => {
      renderMarkdown(`[a link](${href})`);

      expect(screen.getByRole('link', { name: 'a link' }))
        .toHaveAttribute('href', href);
    },
  );

  it('should link a bare URL', () => {
    renderMarkdown('See https://trakt.tv/ too');

    expect(screen.getByRole('link', { name: 'https://trakt.tv/' }))
      .toHaveAttribute('href', 'https://trakt.tv/');
  });

  it('should mark a link nofollow, with no opener and no referrer', () => {
    renderMarkdown('[a link](https://trakt.tv/)');

    expect(screen.getByRole('link', { name: 'a link' })).toHaveAttribute(
      'rel',
      'external nofollow noopener noreferrer',
    );
  });

  describe('for a reader with paths of its own', () => {
    const toOwnPath = (href: string): ResolvedPathname | undefined =>
      href === 'https://trakt.tv/movies/heretic-2024'
        ? '/movies/heretic-2024'
        : undefined;

    const renderLink = (markdown: string) => {
      render(MarkdownBody, { props: { markdown, toOwnPath } });
      return screen.getByRole('link');
    };

    it('should open a link it has a path for in the app, in the same tab', () => {
      const link = renderLink(
        '[*Heretic*](https://trakt.tv/movies/heretic-2024)',
      );

      expect(link).toHaveTextContent('Heretic');
      expect(link).toHaveAttribute('href', '/movies/heretic-2024');
      expect(link).not.toHaveAttribute('target');
      expect(link).not.toHaveAttribute('rel');
    });

    it('should print no space beside its own link', () => {
      const link = renderLink(
        'In [*Heretic*](https://trakt.tv/movies/heretic-2024), he',
      );

      expect(link.closest('p')?.textContent).toBe('In Heretic, he');
    });

    it('should leave a link it has no path for in a new tab', () => {
      const link = renderLink('[a link](https://trakt.tv/about)');

      expect(link).toHaveAttribute('href', 'https://trakt.tv/about');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute(
        'rel',
        'external nofollow noopener noreferrer',
      );
    });

    it('should open its own link in the app inside a spoiler too', () => {
      const link = renderLink(
        '[spoiler][Heretic](https://trakt.tv/movies/heretic-2024)[/spoiler]',
      );

      expect(link).toHaveAttribute('href', '/movies/heretic-2024');
    });
  });

  it('should space a quote as the blocks beside it', () => {
    const { container } = renderMarkdown('before\n\n> quoted\n\nafter');

    expect(container.querySelector('blockquote')).toHaveClass('markdown-block');
    expect(container.querySelector('p')).toHaveClass('markdown-block');
  });

  it('should print a mention apart from the text beside it, as no link', () => {
    const { container } = renderMarkdown('I agree, @sean, but');

    expect(screen.getByText('@sean')).toHaveClass('markdown-mention');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(container.querySelector('p')?.textContent).toBe(
      'I agree, @sean, but',
    );
  });

  it('should render a deeply nested body as its text', () => {
    const markdown = `${'>'.repeat(300)}x`;

    const { container } = renderMarkdown(markdown);

    expect(container.querySelector('blockquote')).not.toBeInTheDocument();
    expect(container).toHaveTextContent(markdown);
  });

  it('should strike text through', () => {
    renderMarkdown('~~gone~~');

    expect(screen.getByText('gone').tagName).toBe('DEL');
  });

  describe('for an unsafe body', () => {
    it('should render a script and raw HTML as text', () => {
      const { container } = renderMarkdown(XSS);

      expect(container.querySelector('script, img')).not.toBeInTheDocument();
      expect(container).toHaveTextContent(XSS);
    });

    it('should render no link to a javascript: URL, only its raw text', () => {
      const { container } = renderMarkdown('[x](javascript:alert(1))');

      expect(screen.queryByRole('link')).not.toBeInTheDocument();
      expect(container).toHaveTextContent(/^\[x\]\(javascript:alert\(1\)\)$/);
    });
  });

  describe('for an inline spoiler', () => {
    function spoiler() {
      return screen.getByText('hidden ending');
    }

    it('should blur the spoiler behind its own reveal', () => {
      renderMarkdown(MARKDOWN);

      expect(spoiler()).toHaveClass('is-blurred');
      expect(showSpoiler()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should reveal the spoiler and move the focus to it', async () => {
      renderMarkdown(MARKDOWN);

      await userEvent.click(
        screen.getByRole('button', { name: 'Show spoiler' }),
      );

      expect(spoiler()).not.toHaveClass('is-blurred');
      expect(spoiler()).toHaveFocus();
    });

    it('should print no space beside the spoiler, hidden or shown', async () => {
      const { container } = renderMarkdown(
        '([spoiler]the killer[/spoiler]), you know.',
      );
      const paragraph = container.querySelector('p');
      const hiddenText = paragraph?.textContent;

      await userEvent.click(showSpoiler() ?? document.body);

      expect(hiddenText).toBe('(the killer), you know.');
      expect(paragraph?.textContent).toBe('(the killer), you know.');
      expect(showSpoiler()).not.toBeInTheDocument();
    });

    it('should blur a spoiler inside a quote', () => {
      const { container } = renderMarkdown(
        '> [spoiler]hidden ending[/spoiler]',
      );

      expect(container.querySelector('blockquote > p')).toContainElement(
        spoiler(),
      );
      expect(spoiler()).toHaveClass('is-blurred');
    });
  });

  describe('for a spoiler over several blocks', () => {
    const PARTS = ['one', 'first', 'second', 'quoted', 'end'];
    const LONG_SPOILER = [
      'Before [spoiler]one',
      '- first\n- second',
      '> quoted',
      'end[/spoiler] after, [spoiler]another[/spoiler]',
    ].join('\n\n');

    const blurredTexts = (container: HTMLElement) =>
      [...container.querySelectorAll('.is-blurred')].map((node) =>
        node.textContent
      );

    it('should blur each part behind a reveal of its own', () => {
      const { container } = renderMarkdown(LONG_SPOILER);

      expect(blurredTexts(container)).toEqual([...PARTS, 'another']);
      expect(screen.getAllByRole('button', { name: 'Show spoiler' }))
        .toHaveLength(PARTS.length + 1);
    });

    it.each(PARTS.map((part, index) => ({ part, index })))(
      'should show every part, and no other spoiler, at one press on "$part", and focus that part',
      async ({ part, index }) => {
        const { container } = renderMarkdown(LONG_SPOILER);
        const buttons = screen.getAllByRole('button', { name: 'Show spoiler' });

        await userEvent.click(buttons.at(index) ?? document.body);

        expect(blurredTexts(container)).toEqual(['another']);
        expect(screen.getAllByRole('button')).toHaveLength(1);
        expect(screen.getByText(part)).toHaveFocus();
      },
    );
  });

  describe('for a body told to show its spoilers', () => {
    const TWO_SPOILERS = '[spoiler]a\n\nb[/spoiler] and [spoiler]c[/spoiler]';

    it('should hide nothing from the start', () => {
      const { container } = renderMarkdown(TWO_SPOILERS, true);

      expect(container.querySelector('.is-blurred')).not.toBeInTheDocument();
      expect(showSpoiler()).not.toBeInTheDocument();
      expect(container).toHaveTextContent('b and c');
    });

    it('should show what it hid once told later, leaving the focus where it was', async () => {
      const elsewhere = mountElement('button');
      const { container, rerender } = renderMarkdown(TWO_SPOILERS, false);
      elsewhere.focus();

      await rerender({ markdown: TWO_SPOILERS, isRevealed: true });

      expect(container.querySelector('.is-blurred')).not.toBeInTheDocument();
      expect(elsewhere).toHaveFocus();
    });
  });
});
