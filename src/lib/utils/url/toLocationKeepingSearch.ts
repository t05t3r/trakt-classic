type ToLocationKeepingSearchParams = {
  url: URL;
  untrack: <T>(fn: () => T) => T;
  toPath: (pathname: string) => string;
};

export function toLocationKeepingSearch({
  url,
  untrack,
  toPath,
}: ToLocationKeepingSearchParams): string {
  // A tracked URL read would rerun the load on every path or search change.
  return untrack(() => `${toPath(url.pathname)}${url.search}`);
}
