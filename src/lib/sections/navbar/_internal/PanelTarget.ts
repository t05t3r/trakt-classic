import type { ClassValue } from 'svelte/elements';

// What makes a link a place of the panel's highlight; the link spreads it.
export type PanelTargetProps = Readonly<{ id: string; class: ClassValue }>;

// The key is unique in the panel.
export type PanelTarget = (key: string) => PanelTargetProps;
