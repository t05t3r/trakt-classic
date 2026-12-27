<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { useStoredToggle } from '$lib/stores/useStoredToggle.ts';
  import { error as printError } from '$lib/utils/console/error.ts';
  import type { Editor } from '@tiptap/core';
  import { tick, untrack } from 'svelte';
  import { createRichTextEditor } from './_internal/createRichTextEditor.ts';
  import { focusAtEnd } from './_internal/focusAtEnd.ts';
  import { isBlank } from './_internal/isBlank.ts';
  import { keepsText } from './_internal/keepsText.ts';
  import RichTextToolbar from './_internal/RichTextToolbar.svelte';
  import { setMarkdown } from './_internal/setMarkdown.ts';
  import type { ToolbarAction } from './_internal/ToolbarAction.ts';
  import type { ToolbarState } from './_internal/ToolbarState.ts';
  import { toSentMarkdown } from './_internal/toSentMarkdown.ts';
  import { toToolbarState } from './_internal/toToolbarState.ts';
  import { wrapSelection } from './_internal/wrapSelection.ts';
  import type { RichTextEditorProps } from './RichTextEditorProps.ts';

  const {
    value,
    onchange,
    placeholder,
    label,
    describedBy,
    isReadOnly = false,
    children,
  }: RichTextEditorProps = $props();

  const UNLIT: ToolbarState = {
    bold: false,
    italic: false,
    strike: false,
    spoiler: false,
    bulletList: false,
    blockquote: false,
  };

  const MARKDOWN_KEY = 'trakt-rich-text-markdown';
  const { isOn: isStoredOn, toggle: toggleStored } =
    useStoredToggle(MARKDOWN_KEY);

  let editor = $state.raw<Editor | null>(null);
  let source = $state.raw<HTMLTextAreaElement | null>(null);
  let opener: Element | null = null;

  let text = $state(untrack(() => value));
  let toolbarState = $state.raw(UNLIT);
  let isEmpty = $state(untrack(() => value.trim() === ''));
  // Apart from the stored choice, which a text the editor would change overrules.
  let isMarkdown = $state(untrack(() => $isStoredOn));
  let isKept = $state(true);

  const blocked = $derived.by(() => {
    if (isReadOnly || !editor) return true;
    return isKept ? false : m.tooltip_text_markdown_blocked();
  });

  // The editor may change from inside a derived, where a tracked write throws.
  const report = (next: string) =>
    untrack(() => {
      text = next;
      onchange(next);
    });

  const mountEditor = (element: HTMLElement) => {
    opener = document.activeElement;
    let isCancelled = false;

    const open = async () => {
      const created = await createRichTextEditor({
        element,
        placeholder,
        label,
        describedBy,
        shouldFocus: () => !isMarkdown && document.activeElement === opener,
        onUpdate: (updated) => report(toSentMarkdown(updated.getMarkdown())),
        onTransaction: (updated) =>
          untrack(() => {
            toolbarState = toToolbarState(updated);
            isEmpty = isBlank(updated);
          }),
      });
      if (isCancelled) {
        created.destroy();
        return;
      }

      isKept = keepsText(created, text);
      isMarkdown ||= !isKept;
      if (!isMarkdown) setMarkdown(created, text);
      editor = created;
    };

    untrack(open).catch((error) => {
      printError(error);
      isMarkdown = true;
    });

    return () => {
      isCancelled = true;
      editor?.destroy();
      editor = null;
    };
  };

  const focusSource = (field: HTMLTextAreaElement) => {
    field.setSelectionRange(field.value.length, field.value.length);
    // The caret first, since the focus is what brings it into view.
    field.focus();
  };

  const mountSource = (field: HTMLTextAreaElement) => {
    source = field;
    if (document.activeElement === opener) focusSource(field);

    return () => {
      source = null;
    };
  };

  const writeSource = (next: string) => {
    report(next);
    if (editor) isKept = keepsText(editor, next);
  };

  // Only the browser's own editing can be undone; it also tells `oninput`.
  const insertInSource = (field: HTMLTextAreaElement, words: string) => {
    if (document.execCommand?.('insertText', false, words)) return;

    field.setRangeText(words);
    writeSource(field.value);
  };

  const wrapInSource = (field: HTMLTextAreaElement, tool: keyof ToolbarState) => {
    const { scrollTop, selectionStart, selectionEnd } = field;
    const { from, to, insert, start, end } = wrapSelection({
      tool,
      text: field.value,
      start: selectionStart,
      end: selectionEnd,
    });

    field.focus({ preventScroll: true });
    field.setSelectionRange(from, to);
    insertInSource(field, insert);
    field.setSelectionRange(start, end);
    field.scrollTop = scrollTop;
  };

  const press = ({ key, run }: ToolbarAction) => {
    if (source) wrapInSource(source, key);
    else if (editor) run(editor);
  };

  const toggleMarkdown = async () => {
    if (!editor) return;

    const isWriting = document.activeElement === (source ?? editor.view.dom);
    isMarkdown = !isMarkdown;
    if ($isStoredOn !== isMarkdown) toggleStored();

    if (isMarkdown) isKept = keepsText(editor, text);
    else setMarkdown(editor, text);

    await tick();
    if (!isWriting) return;
    if (source) focusSource(source);
    else focusAtEnd(editor);
  };

  $effect(() => {
    if (!editor) return;

    editor.setEditable(!isReadOnly, false);
    editor.view.dom.setAttribute('aria-readonly', `${isReadOnly}`);
  });
</script>

<div class="trakt-rich-text-editor">
  <div class="editor-text">
    <div class="editor-surface" hidden={isMarkdown} {@attach mountEditor}></div>
    {#if isMarkdown}
      <textarea
        class="editor-source"
        rows="4"
        aria-label={label}
        aria-describedby={describedBy}
        {placeholder}
        readonly={isReadOnly}
        value={text}
        oninput={(event) => writeSource(event.currentTarget.value)}
        {@attach mountSource}
      ></textarea>
    {:else if isEmpty}
      <span class="editor-placeholder" aria-hidden="true">{placeholder}</span>
    {/if}
  </div>
  <RichTextToolbar
    toolbarState={isMarkdown ? UNLIT : toolbarState}
    isInert={isReadOnly || (!isMarkdown && !editor)}
    onpress={press}
    markdown={{ isOn: isMarkdown, blocked, ontoggle: toggleMarkdown }}
  />
  {@render children?.()}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-rich-text-editor {
    @include glowing-field(
      $fill: var(--color-surface-card),
      $radius: var(--border-radius-xl),
      $rest-shadow: none
    );

    min-width: 0;

    .editor-text {
      position: relative;
      // The foot of the frame stays where it is while the editor loads.
      min-block-size: var(--editor-text-min-height);
      font-size: var(--font-size-text);
      line-height: var(--line-height-text);
      color: var(--color-text-primary);
    }

    .editor-placeholder {
      position: absolute;
      inset-block-start: var(--ni-10);
      inset-inline: var(--ni-18);
      color: var(--color-text-help);
      pointer-events: none;
    }

    .editor-source,
    .editor-surface :global(.ProseMirror) {
      box-sizing: border-box;
      min-block-size: var(--editor-text-min-height);
      padding-block-start: var(--ni-10);
      padding-inline: var(--ni-18);
      // The frame's glow stands in for it.
      outline: none;
      overflow-wrap: anywhere;
    }

    .editor-source {
      display: block;
      inline-size: 100%;
      margin: var(--ni-0);
      padding-block-end: var(--ni-0);
      border: none;
      background: none;
      color: inherit;
      font: inherit;
      resize: none;
      // The frame grows with the text.
      field-sizing: content;

      &::placeholder {
        color: var(--color-text-help);
        opacity: 1;
      }
    }

    .editor-surface {
      :global(:is(p, ul, ol, blockquote)) {
        margin-block: var(--ni-0) var(--ni-10);
      }

      :global(:is(p, ul, ol, blockquote):last-child) {
        margin-block-end: var(--ni-0);
      }

      :global(blockquote) {
        @include quote-style;
      }

      :global(a) {
        @include content-link-style;
      }

      :global([data-spoiler]) {
        border-radius: var(--border-radius-xs);
        background: var(--color-mark-spoiler-fill);
        color: var(--color-mark-spoiler-text);
      }
    }
  }
</style>
