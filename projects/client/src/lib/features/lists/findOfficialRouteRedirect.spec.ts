import { FOREIGN_LIST_PAGE_PATH } from '$mocks/data/lists/FOREIGN_LIST_PAGE_PATH.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { OFFICIAL_LIST } from '$mocks/data/lists/OFFICIAL_LIST.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { OwnerlessListSummaryMappedMock } from '$mocks/data/lists/mapped/OwnerlessListSummaryMappedMock.ts';
import { describe, expect, it, vi } from 'vitest';
import { findOfficialRouteRedirect } from './findOfficialRouteRedirect.ts';

const SLUG = ForeignListSummaryMappedMock.slug;
const ID = `${ForeignListSummaryMappedMock.id}`;

const finding = (officialId: number | null) =>
  vi.fn((_slug: string) => Promise.resolve(officialId));

describe('findOfficialRouteRedirect', () => {
  it('should lead a slug to the official List that holds it', async () => {
    const findOfficialId = finding(OFFICIAL_LIST.id);

    expect(
      await findOfficialRouteRedirect({
        param: SLUG,
        summary: ForeignListSummaryMappedMock,
        findOfficialId,
      }),
    ).toBe(OFFICIAL_LIST_PAGE_PATH);
    expect(findOfficialId).toHaveBeenCalledWith(SLUG);
  });

  it('should find nothing for a slug no official List holds', async () => {
    expect(
      await findOfficialRouteRedirect({
        param: SLUG,
        summary: ForeignListSummaryMappedMock,
        findOfficialId: finding(null),
      }),
    ).toBeUndefined();
  });

  it("should lead a personal List's id to its page without a search", async () => {
    const findOfficialId = finding(OFFICIAL_LIST.id);

    expect(
      await findOfficialRouteRedirect({
        param: ID,
        summary: ForeignListSummaryMappedMock,
        findOfficialId,
      }),
    ).toBe(FOREIGN_LIST_PAGE_PATH);
    expect(findOfficialId).not.toHaveBeenCalled();
  });

  it("should find nothing for a personal List's id when its owner has no slug", async () => {
    expect(
      await findOfficialRouteRedirect({
        param: ID,
        summary: OwnerlessListSummaryMappedMock,
        findOfficialId: finding(null),
      }),
    ).toBeUndefined();
  });
});
