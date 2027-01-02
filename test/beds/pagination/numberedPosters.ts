export type NumberedPoster = { id: number };

// Posters numbered from 1.
export function numberedPosters(count: number): NumberedPoster[] {
  return Array.from({ length: count }, (_, index) => ({ id: index + 1 }));
}
