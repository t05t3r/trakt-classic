import { mountElement } from '$test/beds/dom/mountElement.ts';
import { controlResize } from '$test/beds/resize/controlResize.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { describe, expect, it, onTestFinished } from 'vitest';
import { holdHashSection } from './holdHashSection.ts';

function hold(hash: string) {
  const sections = ['overview', 'comments', 'café', ''].map((id) => {
    const section = mountElement('section');
    section.id = id;
    return section;
  });
  const stop = holdHashSection({ sections, hash });
  onTestFinished(stop);

  return stop;
}

describe('holdHashSection', () => {
  it.each([
    { name: "the hash's section", hash: '#comments', id: 'comments' },
    { name: 'a percent-encoded id', hash: '#caf%C3%A9', id: 'café' },
  ])('should hold $name at the top', ({ hash, id }) => {
    const { resize } = controlResize();
    const scroll = stubScrollIntoView();

    hold(hash);
    const before = scroll.mock.calls.length;
    resize(document.body);

    expect(before).toBeGreaterThan(0);
    expect(scroll).toHaveBeenCalledTimes(before + 1);
    expect(scroll).toHaveBeenCalledWith({ block: 'start' });
    expect(new Set(scroll.mock.contexts))
      .toEqual(new Set([document.getElementById(id)]));
  });

  it.each(['', '#', '#lists'])(
    'should scroll nothing for the hash "%s"',
    (hash) => {
      const { resize } = controlResize();
      const scroll = stubScrollIntoView();

      hold(hash);
      resize(document.body);

      expect(scroll).not.toHaveBeenCalled();
    },
  );

  it('should scroll nothing for a malformed escape', () => {
    const { resize } = controlResize();
    const scroll = stubScrollIntoView();

    expect(() => hold('#caf%C3%A')).not.toThrow();
    resize(document.body);

    expect(scroll).not.toHaveBeenCalled();
  });

  it('should stop holding it after the cleanup', () => {
    const { resize } = controlResize();
    const scroll = stubScrollIntoView();
    const stop = hold('#comments');

    stop();
    const before = scroll.mock.calls.length;
    resize(document.body);

    expect(scroll).toHaveBeenCalledTimes(before);
  });
});
