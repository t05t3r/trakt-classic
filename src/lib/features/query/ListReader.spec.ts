import { useQuery } from '#lib/features/query/useQuery.ts';
import { movieSummaryQuery } from '#lib/requests/queries/movies/movieSummaryQuery.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import ListReaderHost from '#test/beds/lists/ListReaderHost.svelte';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { render, screen } from '@testing-library/svelte';
import { BehaviorSubject, map, of, Subject } from 'rxjs';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';

type Values = Readonly<{ key: string }>;

const A = { key: 'a' };
const B = { key: 'b' };

const readingOf = () => screen.getByRole('status', { name: 'Reading' });
const keyOf = () => screen.getByRole('status', { name: 'Key' });

const readStreams = () => {
  const streams = new Map<string, BehaviorSubject<string>>();
  const read = ({ key }: Values) => {
    const stream = new BehaviorSubject(`Reading ${key}`);
    streams.set(key, stream);
    return stream;
  };

  return { streams, read };
};

describe('ListReader', () => {
  it('should hand its children what it reads at init, reading once', () => {
    const read = vi.fn(({ key }: Values) => of(`Reading ${key}`));
    render(ListReaderHost, { props: { values: A, read } });

    expect(readingOf()).toHaveTextContent('Reading a');
    expect(read.mock.calls).toEqual([[A]]);
  });

  it('should read nothing while the values are undefined', () => {
    const read = vi.fn(({ key }: Values) => of(`Reading ${key}`));
    render(ListReaderHost, { props: { values: undefined, read } });

    expect(readingOf()).toHaveTextContent(/^$/);
    expect(read).not.toHaveBeenCalled();
  });

  it('should read again on a values change, and drop the reading before it', async () => {
    const { streams, read } = readStreams();
    const { rerender } = render(ListReaderHost, { props: { values: A, read } });

    await rerender({ values: B });
    streams.get('a')?.next('Late a');
    await tick();

    expect(readingOf()).toHaveTextContent('Reading b');
    expect(streams.get('a')?.observed).toBe(false);
  });

  it("should hand its children only the live values' own reading, and the live key", async () => {
    const streams = new Map<string, Subject<string>>();
    const read = ({ key }: Values) => {
      const stream = new Subject<string>();
      streams.set(key, stream);
      return stream;
    };
    const { rerender } = render(ListReaderHost, { props: { values: A, read } });

    expect(readingOf()).toHaveTextContent(/^$/);

    streams.get('a')?.next('Reading a');
    await tick();

    expect(readingOf()).toHaveTextContent('Reading a');

    await rerender({ values: B });

    expect(readingOf()).toHaveTextContent(/^$/);
    expect(keyOf()).toHaveTextContent('{"key":"b"}');

    streams.get('b')?.next('Reading b');
    await tick();

    expect(readingOf()).toHaveTextContent('Reading b');
    expect(keyOf()).toHaveTextContent('{"key":"b"}');
  });

  it('should not read again on equal values', async () => {
    const read = vi.fn(({ key }: Values) => of(`Reading ${key}`));
    const { rerender } = render(ListReaderHost, { props: { values: A, read } });

    await rerender({ values: { ...A } });
    await waitNegativeClaim();

    expect(read).toHaveBeenCalledOnce();
  });

  it('should drop the reading when the values turn undefined', async () => {
    const { streams, read } = readStreams();
    const { rerender } = render(ListReaderHost, { props: { values: A, read } });

    await rerender({ values: undefined });

    expect(readingOf()).toHaveTextContent(/^$/);
    expect(streams.get('a')?.observed).toBe(false);
  });

  it('should keep the state and the focus in its children across a values change', async () => {
    const { rerender } = render(ListReaderHost, {
      props: { values: A, read: ({ key }) => of(key) },
    });
    const inside = screen.getByRole('button', { name: 'Closed' });
    inside.click();
    await tick();
    inside.focus();

    await rerender({ values: B });

    expect(readingOf()).toHaveTextContent('b');
    expect(inside).toHaveTextContent('Open');
    expect(inside).toHaveFocus();
  });

  it('should read a query hook, which takes the query client from the context', async () => {
    renderComponent(ListReaderHost, {
      props: {
        values: A,
        read: () =>
          useQuery(movieSummaryQuery({ slug: MovieHereticMappedMock.slug })).pipe(
            map((query) => query.data?.title ?? ''),
          ),
      },
    });

    expect(await screen.findByText(MovieHereticMappedMock.title)).toBeInTheDocument();
  });
});
