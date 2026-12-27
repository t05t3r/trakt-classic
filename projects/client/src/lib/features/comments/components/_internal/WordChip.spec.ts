import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import WordChip from './WordChip.svelte';

function renderChip(count: number) {
  const { container } = render(WordChip, { props: { count } });
  return {
    chip: container.querySelector('.trakt-word-chip'),
    arc: container.querySelector('.ring-arc'),
    check: container.querySelector('.tabler-icon-circle-check-filled'),
  };
}

describe('component: WordChip', () => {
  it.each([0, 4])('should fill its ring for each of %i words', (count) => {
    const { chip, arc, check } = renderChip(count);

    expect(chip).toHaveTextContent(`${count}/5 words`);
    expect(screen.getByText(`${count}/5`).tagName).toBe('B');
    expect(chip).not.toHaveClass('is-enough');
    expect(arc).toHaveAttribute('pathLength', '5');
    expect(arc).toHaveAttribute('stroke-dasharray', `${count} 5`);
    expect(check).toBeNull();
  });

  it.each([
    { count: 5, figure: '5' },
    { count: 1234, figure: '1,234' },
  ])(
    'should have a check in its place at $count words',
    ({ count, figure }) => {
      const { chip, arc, check } = renderChip(count);

      expect(chip).toHaveTextContent(`${figure} words`);
      expect(chip).toHaveClass('is-enough');
      expect(check).toHaveAttribute('aria-hidden', 'true');
      expect(arc).toBeNull();
    },
  );
});
