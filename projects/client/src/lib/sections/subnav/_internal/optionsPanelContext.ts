import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { getContext, setContext } from 'svelte';

export type OptionsPanel = {
  // Shuts the panel and hands the focus back to the gear.
  close: () => void;
  // Runs a control's choice, then shuts the panel without waiting for its write.
  closeAfter: (apply: () => void) => void;
  // Adds a control's "off its default" to the gear's dot; returns its removal.
  report: (read: () => boolean) => () => void;
  // The phone form: the gear's panel holds the controls, each at its row's start.
  isFolded: () => boolean;
};

const OPTIONS_PANEL_KEY = Symbol('options-panel');

// A control outside a panel has nothing to close or dot.
const NO_PANEL: OptionsPanel = {
  close: NOOP_FN,
  closeAfter: (apply) => apply(),
  report: () => NOOP_FN,
  isFolded: () => false,
};

export function setOptionsPanel(panel: OptionsPanel): OptionsPanel {
  return setContext(OPTIONS_PANEL_KEY, panel);
}

export function useOptionsPanel(): OptionsPanel {
  return getContext<OptionsPanel | undefined>(OPTIONS_PANEL_KEY) ?? NO_PANEL;
}
