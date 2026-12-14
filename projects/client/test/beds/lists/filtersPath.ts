// A page with no filters sits at its path alone.
export const filtersPath = (
  path: `/${string}`,
  filters: string,
): `/${string}` => filters === '' ? path : `${path}/${filters}`;
