export type OptionsGearProps = {
  // Found by id, so the focus can return to it after the panel closes.
  id: string;
  // The folded row, the only one that displays the gear.
  isFolded: boolean;
  open: boolean;
  panelId: string;
  ontoggle: () => void;
  // A control in its panel is off its default, so the gear shows a dot.
  changed?: boolean;
};
