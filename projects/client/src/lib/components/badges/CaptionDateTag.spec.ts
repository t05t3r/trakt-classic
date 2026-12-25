import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import CaptionDateTag from './CaptionDateTag.svelte';

const DATE = new Date('2023-06-30T01:00:00.000Z');

describe('component: CaptionDateTag', () => {
  it('should render the date in a caption tag', () => {
    const { container } = render(CaptionDateTag, {
      props: { date: DATE, pattern: 'd MMM yyyy HH:mm' },
    });

    expect(container.querySelector('.trakt-caption-tag'))
      .toHaveTextContent('30 Jun 2023 01:00');
  });

  it('should let the viewer swap the date for a relative one by default', () => {
    render(CaptionDateTag, { props: { date: DATE, pattern: 'HH:mm' } });

    expect(screen.getByRole('button', { name: '01:00' }))
      .toBeInTheDocument();
  });

  it('should render the date with no swap when asked not to swap', () => {
    const { container } = render(CaptionDateTag, {
      props: { date: DATE, pattern: 'HH:mm', swap: false },
    });

    expect(container.querySelector('.trakt-caption-tag'))
      .toHaveTextContent('01:00');
    expect(screen.queryByRole('button')).toBeNull();
  });

  // The mappers read a missing date as MAX_DATE.
  it.each([
    { kind: 'no', date: MAX_DATE },
    { kind: 'an invalid', date: new Date(NaN) },
  ])('should render nothing for $kind date', ({ date }) => {
    const { container } = render(CaptionDateTag, {
      props: { date, pattern: 'd MMM yyyy HH:mm' },
    });

    expect(container.querySelector('.trakt-caption-tag')).toBeNull();
  });
});
