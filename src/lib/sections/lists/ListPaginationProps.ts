export type ListPaginationProps = {
  // An unknown total reads as one page, which draws no links.
  pages: Readonly<{ current: number; total: number | undefined }>;
  // Above or under the rows it pages, each named for its place.
  position: 'top' | 'bottom';
};
