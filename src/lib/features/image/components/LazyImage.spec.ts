import posterFile from '#lib/assets/placeholders/poster.svg?raw';
import { fireEvent, render } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { PLACEHOLDERS } from '#lib/features/image/placeholders.ts';
import { POSTER_SRC } from '#mocks/data/images/POSTER_SRC.ts';
import { NO_HEADSHOT } from '#mocks/data/people/NO_HEADSHOT.ts';
import { HUGH_GRANT } from '#mocks/data/search/HUGH_GRANT.ts';
import { emulateHydrated } from '#test/beds/hydration/emulateHydrated.ts';
import { markImageLoaded } from '#test/beds/image/markImageLoaded.ts';
import { stubSettledImage } from '#test/beds/image/stubSettledImage.ts';
import LazyImage from './LazyImage.svelte';

const POSTER_PROPS = {
  src: POSTER_SRC,
  alt: 'Heretic',
  kind: 'poster',
} as const;

const drawingOf = (svg: Element | null) => {
  const glyph = svg?.querySelector('svg');

  return {
    viewBox: svg?.getAttribute('viewBox'),
    glyph: ['x', 'y', 'width', 'height', 'viewBox'].map((name) =>
      glyph?.getAttribute(name)
    ),
    paths: Array.from(
      glyph?.querySelectorAll('path') ?? [],
      (path) => path.getAttribute('d'),
    ),
  };
};

describe('component: LazyImage', () => {
  it('should keep an image the page arrived with shown while it loads', () => {
    const { container } = render(LazyImage, {
      props: POSTER_PROPS,
    });

    expect(container.querySelector('.trakt-lazy-image')).not.toHaveClass(
      'is-pending',
    );
    expect(container.querySelector('.loading-indicator')).toBeNull();
  });

  it('should hide an image whose src arrives after hydration until it loads', async () => {
    const { container, rerender } = render(LazyImage, {
      props: { ...POSTER_PROPS, src: null },
    });
    emulateHydrated();

    await rerender(POSTER_PROPS);

    expect(container.querySelector('.trakt-lazy-image')).toHaveClass(
      'is-pending',
    );
  });

  it('should mark the root as failed and keep the placeholder visible on error', async () => {
    const { container } = render(LazyImage, {
      props: POSTER_PROPS,
    });

    await fireEvent.error(
      assertDefined(container.querySelector('img.image')),
    );

    const root = container.querySelector('.trakt-lazy-image');
    expect(root).toHaveClass('is-failed');
    expect(container.querySelector('svg.placeholder')).toBeVisible();
  });

  it('should mark the root as failed when the image broke before hydration', () => {
    stubSettledImage({ src: POSTER_SRC, state: 'broken' });

    const { container } = render(LazyImage, { props: POSTER_PROPS });

    expect(container.querySelector('.trakt-lazy-image')).toHaveClass(
      'is-failed',
    );
  });

  it('should render only the placeholder when src is Nil', () => {
    const { container } = render(LazyImage, {
      props: { ...POSTER_PROPS, src: null },
    });

    expect(container.querySelector('svg.placeholder')).not.toBeNull();
    expect(container.querySelector('img.image')).toBeNull();
  });

  it('should render only the placeholder when src is the Placeholder itself', () => {
    const { container } = render(LazyImage, {
      props: { src: PLACEHOLDERS.poster, alt: 'Heretic', kind: 'poster' },
    });

    expect(container.querySelector('svg.placeholder')).not.toBeNull();
    expect(container.querySelector('img.image')).toBeNull();
    expect(container.querySelector('.loading-indicator')).toBeNull();
  });

  it('should not show the loading indicator when src is Nil', () => {
    const { container } = render(LazyImage, {
      props: { ...POSTER_PROPS, src: null },
    });

    expect(container.querySelector('.loading-indicator')).toBeNull();
  });

  it('should default the image to lazy loading', () => {
    const { container } = render(LazyImage, {
      props: POSTER_PROPS,
    });

    expect(container.querySelector('img.image')).toHaveAttribute(
      'loading',
      'lazy',
    );
  });

  it('should pass an eager loading prop through to the image', () => {
    const { container } = render(LazyImage, {
      props: { ...POSTER_PROPS, loading: 'eager' },
    });

    expect(container.querySelector('img.image')).toHaveAttribute(
      'loading',
      'eager',
    );
  });

  it('should set alt on the image and hide the placeholder from assistive tech', () => {
    const { container } = render(LazyImage, {
      props: POSTER_PROPS,
    });

    expect(container.querySelector('img.image')).toHaveAttribute(
      'alt',
      'Heretic',
    );

    expect(container.querySelector('svg.placeholder'))
      .toHaveAttribute('aria-hidden', 'true');
  });

  it('should hide a placeholder file from assistive tech too', () => {
    const { container } = render(LazyImage, {
      props: { ...POSTER_PROPS, kind: 'fanart' },
    });

    const placeholder = container.querySelector('img.placeholder');
    expect(placeholder).toHaveAttribute('alt', '');
    expect(placeholder).toHaveAttribute('aria-hidden', 'true');
  });

  it("should draw the poster's glyph behind the image, before and after it fails", async () => {
    const { container } = render(LazyImage, { props: POSTER_PROPS });
    const glyph = () => container.querySelectorAll('svg.placeholder path');

    expect(glyph()).toHaveLength(4);

    await fireEvent.error(
      assertDefined(container.querySelector('img.image')),
    );

    expect(glyph()).toHaveLength(4);
  });

  it("should draw the poster's Placeholder as its file does", () => {
    const { container } = render(LazyImage, {
      props: { ...POSTER_PROPS, src: null },
    });
    const file = new DOMParser().parseFromString(posterFile, 'image/svg+xml');
    const drawing = drawingOf(file.documentElement);

    expect(drawing.paths).toHaveLength(4);
    expect(drawingOf(container.querySelector('svg.placeholder')))
      .toEqual(drawing);
  });

  it('should size the poster and its placeholder to the intrinsic size', () => {
    const { container } = render(LazyImage, { props: POSTER_PROPS });

    expect(container.querySelector('svg.placeholder'))
      .toHaveAttribute('viewBox', '0 0 300 450');
    const image = container.querySelector('img');
    expect(image).toHaveAttribute('width', '300');
    expect(image).toHaveAttribute('height', '450');
    expect(container.querySelectorAll('img')).toHaveLength(1);
  });

  it.each(
    [
      { kind: 'fanart', width: '853', height: '480' },
      { kind: 'avatar', width: '256', height: '256' },
    ] as const,
  )(
    'should size both images of the $kind kind to its intrinsic size',
    ({ kind, width, height }) => {
      const { container } = render(LazyImage, {
        props: { ...POSTER_PROPS, kind },
      });

      const sizes = [...container.querySelectorAll('img')].map((image) => [
        image.getAttribute('width'),
        image.getAttribute('height'),
      ]);

      expect(sizes).toEqual([[width, height], [width, height]]);
    },
  );

  describe('person', () => {
    const PERSON_PROPS = {
      src: HUGH_GRANT.headshot.url.thumb,
      alt: 'Hugh Grant',
      kind: 'person',
    } as const;

    const figure = (container: HTMLElement) =>
      container.querySelector('svg.placeholder circle');

    it('should draw no figure and no Placeholder behind a headshot', () => {
      const { container } = render(LazyImage, { props: PERSON_PROPS });

      expect(container.querySelector('img.image'))
        .toHaveAttribute('src', PERSON_PROPS.src);
      expect(container.querySelector('img.placeholder')).toBeNull();
      expect(figure(container)).toBeNull();
      expect(container.querySelector('.trakt-lazy-image'))
        .not.toHaveClass('has-figure');
    });

    it.each([
      { name: 'missing', src: undefined },
      { name: 'a Placeholder', src: NO_HEADSHOT.url.thumb },
    ])('should draw the figure alone when the src is $name', ({ src }) => {
      const { container } = render(LazyImage, {
        props: { ...PERSON_PROPS, src },
      });

      expect(figure(container)).toBeInTheDocument();
      expect(container.querySelector('.trakt-lazy-image'))
        .toHaveClass('has-figure');
      expect(container.querySelector('svg.placeholder'))
        .toHaveAttribute('aria-hidden', 'true');
      expect(container.querySelector('img')).toBeNull();
    });

    it('should draw the figure once the headshot fails, until a new src replaces it', async () => {
      const { container, rerender } = render(LazyImage, {
        props: PERSON_PROPS,
      });

      await fireEvent.error(
        assertDefined(container.querySelector('img.image')),
      );

      expect(container.querySelector('.trakt-lazy-image'))
        .toHaveClass('is-failed', 'has-figure');
      expect(figure(container)).toBeInTheDocument();

      await rerender({ ...PERSON_PROPS, src: POSTER_SRC });

      expect(figure(container)).toBeNull();
    });
  });

  describe('mounted after hydration', () => {
    beforeEach(() => {
      emulateHydrated();
    });

    it('should hide the image until it loads', async () => {
      const { container } = render(LazyImage, {
        props: POSTER_PROPS,
      });
      const root = container.querySelector('.trakt-lazy-image');
      expect(root).toHaveClass('is-pending');

      await markImageLoaded(container.querySelector('img.image'));

      expect(root).not.toHaveClass('is-pending');
    });

    it('should show the loading indicator until the image loads', async () => {
      const { container } = render(LazyImage, {
        props: POSTER_PROPS,
      });

      expect(container.querySelector('.loading-indicator')).not.toBeNull();

      const image = container.querySelector('img.image');
      await markImageLoaded(image);

      expect(container.querySelector('.loading-indicator')).toBeNull();
    });

    it('should hide the loading indicator once the image fails', async () => {
      const { container } = render(LazyImage, {
        props: POSTER_PROPS,
      });

      expect(container.querySelector('.loading-indicator')).not.toBeNull();

      await fireEvent.error(
        assertDefined(container.querySelector('img.image')),
      );

      expect(container.querySelector('.loading-indicator')).toBeNull();
    });

    it('should reset the failed state and hide the new src until it loads when a reused instance gets one', async () => {
      const secondSrc =
        '/img/movies/000/075/994/posters/thumb/a12a59d031.jpg.webp';

      // The first src is broken and stays complete; the second is still loading.
      stubSettledImage({ src: POSTER_SRC, state: 'broken' });

      const { container, rerender } = render(LazyImage, {
        props: POSTER_PROPS,
      });
      const root = container.querySelector('.trakt-lazy-image');
      expect(root).toHaveClass('is-failed');

      await rerender({ src: secondSrc, alt: 'Anticipated', kind: 'poster' });

      expect(root).not.toHaveClass('is-failed');
      expect(root).toHaveClass('is-pending');

      await markImageLoaded(container.querySelector('img.image'));

      expect(root).not.toHaveClass('is-pending');
      expect(root).not.toHaveClass('is-failed');
    });

    it('should mark a reused instance loaded when a new src is already cached, without a load event', async () => {
      const secondSrc =
        '/img/movies/000/075/994/posters/thumb/a12a59d031.jpg.webp';

      const { container, rerender } = render(LazyImage, {
        props: POSTER_PROPS,
      });

      await fireEvent.error(
        assertDefined(container.querySelector('img.image')),
      );
      expect(container.querySelector('.trakt-lazy-image')).toHaveClass(
        'is-failed',
      );

      stubSettledImage({ src: secondSrc, state: 'loaded' });

      await rerender({ src: secondSrc, alt: 'Anticipated', kind: 'poster' });

      const root = container.querySelector('.trakt-lazy-image');
      expect(root).not.toHaveClass('is-pending');
      expect(root).not.toHaveClass('is-failed');
    });
  });
});
