// What the section around a toolbar hands it.
export type ToolbarHost = {
  // Only without a title bar, whose spinner then moves into the toolbar.
  loading?: boolean;
  // An Escape from a focused element outside it leaves the panel open; the toolbar by default.
  escapeScope?: HTMLElement;
};
