export type TextFilterPopoverProps = {
  // Names the trigger and the popover.
  label: string;
  // What the term is matched against, under the panel's heading.
  help: string;
  // The term that is on, empty for none.
  value: string;
  // Given the term trimmed, empty to clear it.
  onApply: (term: string) => void;
};
