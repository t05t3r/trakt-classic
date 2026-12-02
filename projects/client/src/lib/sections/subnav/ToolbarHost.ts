// What the section around a toolbar hands it.
export type ToolbarHost = {
  // The section's read is on its way, so the toolbar holds the spinner.
  loading?: boolean;
  // An Escape from a focused element outside it leaves the panel open; the toolbar by default.
  escapeScope?: HTMLElement;
};
