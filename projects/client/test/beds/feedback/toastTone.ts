// The tone a toast is drawn in, as `toastTexts` reads it.
export function toastTone(toast: Element): string | null {
  return toast.getAttribute('data-tone');
}
