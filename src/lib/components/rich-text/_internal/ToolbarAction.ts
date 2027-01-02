import type { Icon } from '@tabler/icons-svelte';
import type { Editor } from '@tiptap/core';
import type { ToolbarState } from './ToolbarState.ts';

export type ToolbarAction = {
  key: keyof ToolbarState;
  label: string;
  icon: Icon;
  run: (editor: Editor) => void;
};
