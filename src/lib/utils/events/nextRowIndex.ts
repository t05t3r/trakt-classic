type NextRowIndexParams = { key: string; index: number; count: number };

export function nextRowIndex(
  { key, index, count }: NextRowIndexParams,
): number | undefined {
  if (count === 0) return undefined;

  switch (key) {
    case 'ArrowDown':
      return (index + 1) % count;
    case 'ArrowUp':
      return index <= 0 ? count - 1 : index - 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
}
