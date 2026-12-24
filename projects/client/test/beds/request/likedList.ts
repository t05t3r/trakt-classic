// A like of `list`, which a spec may leave partial or null.
export function likedList(list: object | null) {
  return { liked_at: '2025-01-01T00:00:00.000Z', type: 'list', list };
}
