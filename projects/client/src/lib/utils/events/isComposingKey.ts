// Safari ends a composition before the keydown that ended it, which only its code, 229, still marks.
export function isComposingKey(event: KeyboardEvent): boolean {
  return event.isComposing || event.keyCode === 229;
}
