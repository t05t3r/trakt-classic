import { getContext, setContext } from 'svelte';

export function getOrCreateContext<T>(key: symbol, create: () => T): T {
  return getContext<T | undefined>(key) ?? setContext(key, create());
}
