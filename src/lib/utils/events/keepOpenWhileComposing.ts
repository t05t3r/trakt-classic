import { isComposingKey } from './isComposingKey.ts';

// A bits-ui layer's onEscapeKeydown: an Escape that ends a composition is the field's.
export function keepOpenWhileComposing(event: KeyboardEvent): void {
  if (isComposingKey(event)) event.preventDefault();
}
