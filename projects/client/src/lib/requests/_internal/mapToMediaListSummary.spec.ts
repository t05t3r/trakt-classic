import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { SiloListsResponseMock } from '$mocks/data/summary/shows/silo/response/SiloListsResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToMediaListSummary } from './mapToMediaListSummary.ts';

const SILOS = assertDefined(SiloListsResponseMock.at(0));

describe('mapToMediaListSummary', () => {
  it('should map a list with every poster the API sends', () => {
    expect(mapToMediaListSummary(SILOS)).toEqual(PERSONAL_MEDIA_LIST);
  });

  it.each([true, false])(
    'should map whether the list numbers its items (%s)',
    (displayNumbers) => {
      const mapped = mapToMediaListSummary({
        ...SILOS,
        display_numbers: displayNumbers,
      });

      expect(mapped.displayNumbers).toBe(displayNumbers);
    },
  );

  it('should map the comment count', () => {
    const mapped = mapToMediaListSummary({ ...SILOS, comment_count: 17 });

    expect(mapped.commentCount).toBe(17);
  });

  it.each([true, false])(
    'should map whether the list allows comments (%s)',
    (allowComments) => {
      const mapped = mapToMediaListSummary({
        ...SILOS,
        allow_comments: allowComments,
      });

      expect(mapped.allowComments).toBe(allowComments);
    },
  );

  it.each([11768, 0, null])(
    "should map the List's total runtime (%s)",
    (totalRuntime) => {
      const mapped = mapToMediaListSummary({
        ...SILOS,
        total_runtime: totalRuntime,
      });

      expect(mapped.totalRuntime).toBe(totalRuntime);
    },
  );
});
