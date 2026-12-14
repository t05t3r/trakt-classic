// The `METHOD /path` form the request beds list a request in.
export function toRequestLabel(method: string, url: string): string {
  return `${method} ${new URL(url).pathname}`;
}
