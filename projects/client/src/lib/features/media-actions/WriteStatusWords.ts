// A write's own words for the statuses it names.
export type WriteStatusWords = Readonly<
  Partial<Record<number, () => string>>
>;
