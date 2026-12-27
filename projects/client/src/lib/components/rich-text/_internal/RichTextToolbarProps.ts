import type { ToolbarAction } from './ToolbarAction.ts';
import type { ToolbarState } from './ToolbarState.ts';

export type RichTextToolbarProps = {
  toolbarState: ToolbarState;
  // The tools refuse a press and dim.
  isInert: boolean;
  onpress: (action: ToolbarAction) => void;
  markdown: {
    isOn: boolean;
    // The reason, or `true` while the toggle needs none.
    blocked: boolean | string;
    ontoggle: () => void;
  };
};
