import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ListDescription from './ListDescription.svelte';

const TEXT = 'Movies, shows, seasons, and episodes I plan to watch.';

function renderDescription(text: string) {
  return render(ListDescription, { props: { text } });
}

describe('component: ListDescription', () => {
  it('should set its text as a paragraph inside the clamp', () => {
    renderDescription(TEXT);

    const paragraph = screen.getByText(TEXT);
    expect(paragraph.tagName).toBe('P');
    expect(paragraph.closest('.clamped-content')).toHaveClass('is-clamped');
  });

  it('should render its text as Markdown', () => {
    const { container } = renderDescription(
      'one\ntwo\n\n**Bold** and *italic* [Trakt](https://trakt.tv/)\n\n' +
        'The end: [spoiler]the twist[/spoiler]',
    );

    const paragraphs = [...container.querySelectorAll('p')];
    expect(paragraphs).toHaveLength(3);
    expect(paragraphs.at(0)?.querySelectorAll('br')).toHaveLength(1);
    expect(paragraphs.at(0)).toHaveTextContent(/^onetwo$/);
    expect(paragraphs.at(1)).toHaveTextContent(/^Bold and italic Trakt$/);
    expect(screen.getByText('Bold').tagName).toBe('STRONG');
    expect(screen.getByText('italic').tagName).toBe('EM');
    expect(screen.getByRole('link', { name: 'Trakt' })).toHaveAttribute(
      'href',
      'https://trakt.tv/',
    );
    expect(screen.getByText('the twist')).toHaveClass('is-blurred');
  });
});
