import { toastMessages } from '$test/beds/feedback/toastMessages.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useToasts } from './useToasts.ts';

const current = () => firstValueFrom(useToasts().toasts);

const emissionsDuring = (act: () => void) => {
  const emissions = collectStates(useToasts().toasts);

  act();

  return emissions.slice(1);
};

describe('store: useToasts', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
  });

  it('should list the newest toast first', async () => {
    const { notify } = useToasts();

    notify('first');
    notify('second');

    expect(await toastMessages()).toEqual(['second', 'first']);
  });

  it('should hold a toast in the error tone unless told otherwise', async () => {
    const { notify } = useToasts();

    notify('first');
    notify('second', 'success');

    expect((await current()).map(({ message, tone }) => ({ message, tone })))
      .toEqual([
        { message: 'second', tone: 'success' },
        { message: 'first', tone: 'error' },
      ]);
  });

  it('should dismiss each toast 6 s after its own notify', async () => {
    const { notify } = useToasts();

    notify('first');
    vi.advanceTimersByTime(2000);
    notify('second');

    vi.advanceTimersByTime(3999);
    expect(await toastMessages()).toEqual(['second', 'first']);

    vi.advanceTimersByTime(1);
    expect(await toastMessages()).toEqual(['second']);

    vi.advanceTimersByTime(1999);
    expect(await toastMessages()).toEqual(['second']);

    vi.advanceTimersByTime(1);
    expect(await toastMessages()).toEqual([]);
  });

  it('should remove only the dismissed toast', async () => {
    const { notify, dismiss } = useToasts();

    notify('first');
    notify('second');
    notify('third');
    const second = (await current()).at(1);

    dismiss(second?.id ?? '');

    expect(await toastMessages()).toEqual(['third', 'first']);
  });

  it('should emit nothing for an unknown id', () => {
    const { notify, dismiss } = useToasts();
    notify('first');

    expect(emissionsDuring(() => dismiss('unknown'))).toEqual([]);
  });

  it('should drop the oldest toast when a fourth arrives', async () => {
    const { notify } = useToasts();

    notify('first');
    notify('second');
    notify('third');
    notify('fourth');

    expect(await toastMessages()).toEqual(['fourth', 'third', 'second']);
  });

  it('should emit nothing when an evicted toast would have expired', () => {
    const { notify } = useToasts();

    notify('first');
    vi.advanceTimersByTime(1000);
    notify('second');
    notify('third');
    notify('fourth');

    expect(emissionsDuring(() => vi.advanceTimersByTime(5000))).toEqual([]);
  });

  describe('a message already showing', () => {
    it('should keep its toast in place rather than add one', async () => {
      const { notify } = useToasts();
      notify('first');
      notify('second');
      const before = await current();

      notify('first');

      expect(await current()).toEqual(before);
    });

    it('should evict no toast', async () => {
      const { notify } = useToasts();
      notify('first');
      notify('second');
      notify('third');

      notify('first');

      expect(await toastMessages()).toEqual(['third', 'second', 'first']);
    });

    it('should emit nothing', () => {
      const { notify } = useToasts();
      notify('first');

      expect(emissionsDuring(() => notify('first'))).toEqual([]);
    });

    it('should restart its 6 s timer', async () => {
      const { notify } = useToasts();
      notify('first');
      const shown = await current();
      vi.advanceTimersByTime(4000);

      notify('first');
      vi.advanceTimersByTime(5999);
      expect(await current()).toEqual(shown);

      vi.advanceTimersByTime(1);
      expect(await toastMessages()).toEqual([]);
    });

    it('should show a new toast once the first faded', async () => {
      const { notify } = useToasts();
      notify('first');
      const faded = (await current()).at(0);
      vi.advanceTimersByTime(6000);

      notify('first');
      const shown = await current();

      expect(shown.map((toast) => toast.message)).toEqual(['first']);
      expect(shown.at(0)?.id).not.toBe(faded?.id);
    });
  });

  it('should leave no pending timer behind a dismissed toast', async () => {
    const { notify, dismiss } = useToasts();
    notify('first');

    dismiss((await current()).at(0)?.id ?? '');

    expect(vi.getTimerCount()).toBe(0);
  });
});
