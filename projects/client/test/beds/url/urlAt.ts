export function urlAt(path: string): URL {
  return new URL(path, 'http://localhost');
}
