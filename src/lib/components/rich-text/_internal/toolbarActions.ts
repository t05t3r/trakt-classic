import * as m from '#lib/features/i18n/messages.ts';
import IconBold from '@tabler/icons-svelte/icons/bold';
import IconEyeOff from '@tabler/icons-svelte/icons/eye-off';
import IconItalic from '@tabler/icons-svelte/icons/italic';
import IconList from '@tabler/icons-svelte/icons/list';
import IconQuote from '@tabler/icons-svelte/icons/quote';
import IconStrikethrough from '@tabler/icons-svelte/icons/strikethrough';
import { isolateCursorLine } from './isolateCursorLine.ts';
import type { ToolbarAction } from './ToolbarAction.ts';

export function toolbarActions(): ReadonlyArray<ToolbarAction> {
  return [
    {
      key: 'bold',
      label: m.button_label_format_bold(),
      icon: IconBold,
      run: (editor) => editor.chain().focus().toggleBold().run(),
    },
    {
      key: 'italic',
      label: m.button_label_format_italic(),
      icon: IconItalic,
      run: (editor) => editor.chain().focus().toggleItalic().run(),
    },
    {
      key: 'strike',
      label: m.button_label_format_strikethrough(),
      icon: IconStrikethrough,
      run: (editor) => editor.chain().focus().toggleStrike().run(),
    },
    {
      key: 'spoiler',
      label: m.button_label_format_spoiler(),
      icon: IconEyeOff,
      run: (editor) => editor.chain().focus().toggleSpoiler().run(),
    },
    {
      key: 'bulletList',
      label: m.button_label_format_list(),
      icon: IconList,
      run: (editor) =>
        editor
          .chain()
          .focus()
          .command(isolateCursorLine)
          .toggleBulletList()
          .run(),
    },
    {
      key: 'blockquote',
      label: m.button_label_format_quote(),
      icon: IconQuote,
      run: (editor) =>
        editor
          .chain()
          .focus()
          .command(isolateCursorLine)
          .toggleBlockquote()
          .run(),
    },
  ];
}
