// Two unknown slugs are no match, so a slugless owner never reads as the viewer.
export function isOwnList(
  ownerSlug: string | Nil,
  viewerSlug: string | Nil,
): boolean {
  if (!ownerSlug || !viewerSlug) return false;

  return ownerSlug === viewerSlug;
}
