import type { Attachment } from 'svelte/attachments';

const reports = new Map<Element, () => void>();
let observer: ResizeObserver | undefined;

function sharedObserver(): ResizeObserver {
  observer ??= new ResizeObserver((entries) =>
    entries.forEach((entry) => reports.get(entry.target)?.())
  );
  return observer;
}

function release(node: HTMLElement) {
  observer?.unobserve(node);
  reports.delete(node);
  if (reports.size > 0) return;

  observer?.disconnect();
  observer = undefined;
}

export function observeResize(
  onResize: (node: HTMLElement) => void,
): Attachment<HTMLElement> {
  return (node) => {
    // Set before observing, since a report may follow as soon as it is observed.
    reports.set(node, () => onResize(node));
    sharedObserver().observe(node);

    return () => release(node);
  };
}
