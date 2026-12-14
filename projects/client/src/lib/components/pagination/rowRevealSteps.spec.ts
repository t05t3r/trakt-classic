import { describe, expect, it, vi } from 'vitest';
import { rowRevealSteps } from './rowRevealSteps.ts';

describe('util: rowRevealSteps', () => {
  it('should offer less and more as the reveal reports them', () => {
    const setRowCount = vi.fn();

    expect(
      rowRevealSteps({
        reveal: { openRows: 1, showLess: false, showMore: true },
        setRowCount,
      }),
    ).toMatchObject({ showLess: false, showMore: true });
    expect(
      rowRevealSteps({
        reveal: { openRows: 3, showLess: true, showMore: false },
        setRowCount,
      }),
    ).toMatchObject({ showLess: true, showMore: false });
  });

  it('should close the last open row on less', () => {
    const setRowCount = vi.fn();
    const { onless } = rowRevealSteps({
      reveal: { openRows: 2, showLess: true, showMore: true },
      setRowCount,
    });

    onless();

    expect(setRowCount).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('should open the next row on more', () => {
    const setRowCount = vi.fn();
    const { onmore } = rowRevealSteps({
      reveal: { openRows: 2, showLess: true, showMore: true },
      setRowCount,
    });

    onmore();

    expect(setRowCount).toHaveBeenCalledExactlyOnceWith(3);
  });
});
