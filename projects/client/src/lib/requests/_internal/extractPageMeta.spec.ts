import { describe, expect, it } from 'vitest';
import { extractPageMeta } from './extractPageMeta.ts';

describe('extractPageMeta', () => {
  it('should extract paginated page meta from headers with valid values', () => {
    const headers = new Headers({
      'x-pagination-page': '5',
      'x-pagination-page-count': '10',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 5,
      total: 10,
    });
  });

  it('should return infinite type when page count header is missing', () => {
    const headers = new Headers();

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'infinite',
      current: 1,
    });
  });

  it('should return infinite type when only page count header is absent', () => {
    const headers = new Headers({
      'x-pagination-page': '3',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'infinite',
      current: 1,
    });
  });

  it('should default current to 1 when current page header is missing', () => {
    const headers = new Headers({
      'x-pagination-page-count': '20',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 20,
    });
  });

  it('should handle invalid current page value by defaulting to 1', () => {
    const headers = new Headers({
      'x-pagination-page': 'invalid',
      'x-pagination-page-count': '10',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 10,
    });
  });

  it('should handle invalid total page count by defaulting to 1', () => {
    const headers = new Headers({
      'x-pagination-page': '5',
      'x-pagination-page-count': 'invalid',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 1,
    });
  });

  it('should handle zero current page by converting to 1', () => {
    const headers = new Headers({
      'x-pagination-page': '0',
      'x-pagination-page-count': '10',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 10,
    });
  });

  it('should handle negative current page by converting to 1', () => {
    const headers = new Headers({
      'x-pagination-page': '-5',
      'x-pagination-page-count': '10',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 10,
    });
  });

  it('should handle zero total page count by converting to 1', () => {
    const headers = new Headers({
      'x-pagination-page': '1',
      'x-pagination-page-count': '0',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 1,
    });
  });

  it('should handle negative total page count by converting to 1', () => {
    const headers = new Headers({
      'x-pagination-page': '1',
      'x-pagination-page-count': '-10',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 1,
    });
  });

  it('should handle decimal values by truncating to integers', () => {
    const headers = new Headers({
      'x-pagination-page': '5.7',
      'x-pagination-page-count': '10.9',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 5,
      total: 10,
    });
  });

  it('should handle first page and last page correctly', () => {
    const headers = new Headers({
      'x-pagination-page': '1',
      'x-pagination-page-count': '1',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 1,
      total: 1,
    });
  });

  it('should handle large page numbers', () => {
    const headers = new Headers({
      'x-pagination-page': '999',
      'x-pagination-page-count': '1000',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 999,
      total: 1000,
    });
  });

  it('should handle mismatching counts', () => {
    const headers = new Headers({
      'x-pagination-page': '123',
      'x-pagination-page-count': '10',
    });

    const result = extractPageMeta(headers);

    expect(result).toEqual({
      type: 'paginated',
      current: 10,
      total: 10,
    });
  });

  describe('item count', () => {
    function pageMetaWithItemCount(itemCount: string) {
      return extractPageMeta(
        new Headers({
          'x-pagination-page': '1',
          'x-pagination-page-count': '7',
          'x-pagination-item-count': itemCount,
        }),
      );
    }

    it('should read the item count from its header', () => {
      expect(pageMetaWithItemCount('121')).toEqual({
        type: 'paginated',
        current: 1,
        total: 7,
        itemCount: 121,
      });
    });

    it('should keep an item count of zero', () => {
      expect(pageMetaWithItemCount('0')).toHaveProperty('itemCount', 0);
    });

    it('should leave the item count unknown when its header is absent', () => {
      const result = extractPageMeta(
        new Headers({
          'x-pagination-page': '1',
          'x-pagination-page-count': '7',
        }),
      );

      expect(result).toEqual({
        type: 'paginated',
        current: 1,
        total: 7,
        itemCount: undefined,
      });
    });

    it('should leave the item count unknown when its header is not a number', () => {
      expect(pageMetaWithItemCount('many')).toEqual({
        type: 'paginated',
        current: 1,
        total: 7,
        itemCount: undefined,
      });
    });
  });

  describe('trending user count', () => {
    const PAGE_HEADERS = {
      'x-pagination-page': '1',
      'x-pagination-page-count': '7',
    };

    it('should read the trending user count from its header', () => {
      const result = extractPageMeta(
        new Headers({ ...PAGE_HEADERS, 'x-trending-user-count': '421081' }),
      );

      expect(result).toHaveProperty('trendingUserCount', 421081);
    });

    it('should leave out the trending user count when its header is absent', () => {
      const result = extractPageMeta(new Headers(PAGE_HEADERS));

      expect(result).not.toHaveProperty('trendingUserCount');
    });
  });

  describe('list total runtime', () => {
    const PAGE_HEADERS = {
      'x-pagination-page': '1',
      'x-pagination-page-count': '7',
    };

    it("should read the List's total runtime from its header", () => {
      const result = extractPageMeta(
        new Headers({ ...PAGE_HEADERS, 'x-list-total-runtime': '11768' }),
      );

      expect(result).toHaveProperty('listTotalRuntime', 11768);
    });

    it('should keep a total runtime of zero', () => {
      const result = extractPageMeta(
        new Headers({ ...PAGE_HEADERS, 'x-list-total-runtime': '0' }),
      );

      expect(result).toHaveProperty('listTotalRuntime', 0);
    });

    it('should leave out the total runtime when its header is absent', () => {
      const result = extractPageMeta(new Headers(PAGE_HEADERS));

      expect(result).not.toHaveProperty('listTotalRuntime');
    });
  });
});
