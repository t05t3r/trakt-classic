// How browsers mark a key of a composition, Safari the one that ends it by its code alone.
export const COMPOSING = [
  { mark: 'isComposing', init: { isComposing: true } },
  { mark: 'the key code 229', init: { keyCode: 229 } },
] as const;
