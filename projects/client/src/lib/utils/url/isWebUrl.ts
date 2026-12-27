import { toUrl } from './toUrl.ts';

const WEB_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:']);

export function isWebUrl(url: string): boolean {
  return WEB_PROTOCOLS.has(toUrl(url)?.protocol ?? '');
}
