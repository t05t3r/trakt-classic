export type ClearButtonProps = {
  // The button's name: its title while hidden, its text when shown.
  label: string;
  isLabelShown?: boolean;
  // `ringless` leaves an X whose label is hidden with its glyph alone.
  variant?: 'default' | 'ringless';
  onclick: () => void;
};
