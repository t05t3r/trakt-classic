import { collectStates } from '$test/beds/store/collectStates.ts';
import { BehaviorSubject, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounceAfterFirst } from './debounceAfterFirst.ts';

const DELAY = 250;

describe('util: debounceAfterFirst', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should emit the first value at once, one held before the subscription included', () => {
    const seen = collectStates(
      new BehaviorSubject('silo').pipe(debounceAfterFirst(DELAY)),
    );

    expect(seen).toEqual(['silo']);
  });

  it('should emit only the last of a run of later values, once the delay has passed', () => {
    const source = new Subject<string>();
    const seen = collectStates(source.pipe(debounceAfterFirst(DELAY)));

    source.next('s');
    source.next('si');
    vi.advanceTimersByTime(DELAY - 1);
    source.next('silo');
    vi.advanceTimersByTime(DELAY - 1);
    expect(seen).toEqual(['s']);

    vi.advanceTimersByTime(1);
    expect(seen).toEqual(['s', 'silo']);
  });

  it('should emit the first value of each subscription at once', () => {
    const source = new BehaviorSubject('silo');
    const debounced = source.pipe(debounceAfterFirst(DELAY));
    collectStates(debounced);
    source.next('devs');

    expect(collectStates(debounced)).toEqual(['devs']);
  });
});
