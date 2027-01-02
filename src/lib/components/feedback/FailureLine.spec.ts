import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import FailureLine from './FailureLine.svelte';

describe('component: FailureLine', () => {
  it('should announce the failure, its glyph hidden', () => {
    render(FailureLine, { props: { message: FAILED_WRITE_TOAST } });

    const line = screen.getByRole('alert');
    expect(line).toHaveTextContent(FAILED_WRITE_TOAST);
    expect(line.querySelector('.tabler-icon-alert-circle'))
      .toHaveAttribute('aria-hidden', 'true');
  });
});
