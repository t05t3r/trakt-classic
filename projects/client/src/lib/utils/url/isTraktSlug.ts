export function isTraktSlug(value: string): boolean {
  return /^[a-z0-9_-]+$/.test(value);
}
