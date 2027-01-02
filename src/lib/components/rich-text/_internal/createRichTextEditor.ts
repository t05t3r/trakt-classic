import { MARKED_OPTIONS } from '#lib/components/markdown/MARKED_OPTIONS.ts';
import { isWebUrl } from '#lib/utils/url/isWebUrl.ts';
import type { Editor } from '@tiptap/core';
import { focusAtEnd } from './focusAtEnd.ts';
import { stripPastedLinks } from './stripPastedLinks.ts';

export type CreateRichTextEditorProps = {
  element: HTMLElement;
  placeholder: string;
  label: string;
  describedBy?: string;
  // Asked once the editor stands.
  shouldFocus: () => boolean;
  onUpdate: (editor: Editor) => void;
  onTransaction: (editor: Editor) => void;
};

export async function createRichTextEditor({
  element,
  placeholder,
  label,
  describedBy,
  shouldFocus,
  onUpdate,
  onTransaction,
}: CreateRichTextEditorProps): Promise<Editor> {
  const [
    { Editor },
    { default: StarterKit },
    { Markdown },
    { SpoilerMark },
    { BareAddress },
  ] = await Promise.all([
    import('@tiptap/core'),
    import('@tiptap/starter-kit'),
    import('@tiptap/markdown'),
    import('./SpoilerMark.ts'),
    import('./BareAddress.ts'),
  ]);

  return new Editor({
    element,
    extensions: [
      StarterKit.configure({
        code: false,
        codeBlock: false,
        heading: false,
        horizontalRule: false,
        trailingNode: false,
        underline: false,
        link: {
          openOnClick: false,
          autolink: false,
          linkOnPaste: false,
          // The paste rule of a bare address asks this alone.
          shouldAutoLink: () => false,
          isAllowedUri: isWebUrl,
        },
      }),
      SpoilerMark,
      BareAddress,
      Markdown.configure({ markedOptions: MARKED_OPTIONS }),
    ],
    // By default a read-only editor has none, and a browser drops its focus.
    coreExtensionOptions: { tabindex: { value: '0' } },
    editorProps: {
      transformPastedHTML: stripPastedLinks,
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        'aria-placeholder': placeholder,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      },
    },
    onUpdate: ({ editor }) => onUpdate(editor),
    onTransaction: ({ editor }) => onTransaction(editor),
    onCreate: ({ editor }) => {
      if (!shouldFocus()) return;
      focusAtEnd(editor);
    },
  });
}
