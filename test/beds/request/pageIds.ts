type PageIdsParams = {
  page: number;
  pageSize: number;
  count?: number;
};

// Ids follow the page size, so no two pages share an id, a short one included.
export function pageIds({
  page,
  pageSize,
  count = pageSize,
}: PageIdsParams): ReadonlyArray<number> {
  const first = (page - 1) * pageSize + 1;

  return Array.from({ length: count }, (_, index) => first + index);
}
