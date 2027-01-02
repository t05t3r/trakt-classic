import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import CountBox from './CountBox.svelte';

describe('component: CountBox', () => {
  it.each([0, 62])('should show a count of %s', (count) => {
    render(CountBox, { props: { count } });

    expect(screen.getByText(String(count))).toHaveClass('trakt-count-box');
  });
});
