import { silenceWarnings } from '$test/beds/console/silenceWarnings.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import HintHost from '$lib/components/tooltip/HintHost.svelte';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { loadedRichTextEditor } from '$test/beds/rich-text/loadedRichTextEditor.ts';
import { nextFrame } from '$test/beds/promise/nextFrame.ts';
import { runInDerived } from '$test/beds/svelte/runInDerived.svelte.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import RichTextEditor from './RichTextEditor.svelte';
import type { RichTextEditorProps } from './RichTextEditorProps.ts';

const PLACEHOLDER = 'Write a comment...';
const TOOLS = ['Bold', 'Italic', 'Strikethrough', 'Spoiler', 'List', 'Quote'];

const toProps = (
  props: Partial<RichTextEditorProps> = {},
): RichTextEditorProps => ({
  value: '',
  onchange: vi.fn(),
  placeholder: PLACEHOLDER,
  label: 'Your comment',
  ...props,
});

const field = () => screen.getByRole('textbox', { name: 'Your comment' });
const tool = (name: string) => screen.getByRole('button', { name });

const source = () =>
  screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Your comment' });

const selectIn = (field: HTMLTextAreaElement, words: string) => {
  const start = field.value.indexOf(words);
  field.setSelectionRange(start, start + words.length);
};

const selectedIn = (
  { value, selectionStart, selectionEnd }: HTMLTextAreaElement,
) => value.slice(selectionStart, selectionEnd);

const isSourceStored = () =>
  safeLocalStorage.getItem('trakt-rich-text-markdown') === 'true';

const renderSource = async (props?: Partial<RichTextEditorProps>) => {
  render(RichTextEditor, { props: toProps(props) });
  await waitFor(() =>
    expect(screen.getByRole('textbox')).toBeInstanceOf(HTMLTextAreaElement)
  );
};

const renderLoaded = async (props?: Partial<RichTextEditorProps>) => {
  const result = render(RichTextEditor, { props: toProps(props) });

  return { ...result, editor: await loadedRichTextEditor() };
};

describe('component: RichTextEditor', () => {
  it('should show stored Markdown as formatted text', async () => {
    const { container } = await renderLoaded({
      value: 'It was **great**, ~~not~~, he is [spoiler]the killer[/spoiler]',
    });

    expect(container.querySelector('strong')).toHaveTextContent('great');
    expect(container.querySelector('s')).toHaveTextContent('not');
    expect(container.querySelector('[data-spoiler]')).toHaveTextContent(
      'the killer',
    );
    expect(field().textContent).toBe('It was great, not, he is the killer');
  });

  it('should name the field, describe it and let it take several lines', async () => {
    const hint = mountElement('p');
    hint.id = 'hint';
    hint.textContent = 'Write at least 5 words.';
    await renderLoaded({ describedBy: hint.id });

    expect(field()).toHaveAccessibleDescription('Write at least 5 words.');
    expect(field()).toHaveAttribute('aria-multiline', 'true');
    expect(field()).toHaveAttribute('aria-placeholder', PLACEHOLDER);
  });

  it('should ignore a later value and report none of its own', async () => {
    const onchange = vi.fn();
    const { rerender } = await renderLoaded({ value: 'one', onchange });

    await rerender(toProps({ value: 'two', onchange }));

    expect(field().textContent).toBe('one');
    expect(onchange).not.toHaveBeenCalled();
  });

  it('should report the text as Markdown without the blank lines at its ends', async () => {
    const onchange = vi.fn();
    const { editor } = await renderLoaded({ onchange });

    editor.commands.setContent('<p></p><p>so <strong>good</strong></p><p></p>');
    expect(onchange).toHaveBeenLastCalledWith('so **good**');
  });

  it('should draw what the caller adds under the tools', async () => {
    const { container } = await renderLoaded({ children: glyphSnippet });

    const added = assertDefined(container.querySelector('.glyph'));
    expect(follows(screen.getByRole('toolbar'), added)).toBe(true);
  });

  it('should not throw when the text changes while Svelte is updating', async () => {
    const { editor } = await renderLoaded();

    expect(() => runInDerived(() => editor.commands.insertContent('hello')))
      .not.toThrow();
  });

  describe('placeholder', () => {
    it('should stand while the editor loads, and until something is written', async () => {
      render(RichTextEditor, { props: toProps() });
      expect(screen.getByText(PLACEHOLDER)).toBeVisible();

      const editor = await loadedRichTextEditor();
      expect(screen.getByText(PLACEHOLDER)).toBeVisible();

      editor.commands.insertContent('hello');
      await waitFor(() => expect(screen.queryByText(PLACEHOLDER)).toBeNull());

      editor.commands.clearContent();
      expect(await screen.findByText(PLACEHOLDER)).toBeVisible();
    });

    it('should not stand over a text on its way', () => {
      render(RichTextEditor, { props: toProps({ value: 'hello' }) });

      expect(screen.queryByText(PLACEHOLDER)).toBeNull();
    });

    it('should not stand beside the marker of an empty list', async () => {
      await renderLoaded();

      await userEvent.click(tool('List'));

      await waitFor(() => expect(screen.queryByText(PLACEHOLDER)).toBeNull());
    });
  });

  describe('tools', () => {
    it('should stand in one row named "Formatting", none of them lit', async () => {
      await renderLoaded();

      const row = screen.getByRole('toolbar', { name: 'Formatting' });
      const tools = within(row).getAllByRole('button');
      expect(tools).toEqual([...TOOLS, 'Markdown'].map(tool));
      for (const button of tools) {
        expect(button).toHaveAttribute('aria-pressed', 'false');
      }
    });

    it('should refuse a press until the editor has loaded', async () => {
      render(RichTextEditor, { props: toProps() });

      for (const name of TOOLS) {
        expect(tool(name)).toHaveAttribute('aria-disabled', 'true');
      }
      tool('Bold').click();

      await loadedRichTextEditor();
      expect(tool('Bold')).toHaveAttribute('aria-pressed', 'false');
    });

    it.each([
      ['Bold', '**good**'],
      ['Italic', '*good*'],
      ['Strikethrough', '~~good~~'],
      ['Spoiler', '[spoiler]good[/spoiler]'],
      ['List', '- good'],
      ['Quote', '> good'],
    ])(
      'should write %s as %s, light the tool and undo it',
      async (name, markdown) => {
        const onchange = vi.fn();
        const { editor } = await renderLoaded({ value: 'good', onchange });
        editor.commands.setTextSelection({ from: 1, to: 5 });

        await userEvent.click(tool(name));
        expect(onchange).toHaveBeenLastCalledWith(markdown);
        expect(tool(name)).toHaveAttribute('aria-pressed', 'true');

        await userEvent.click(tool(name));
        expect(onchange).toHaveBeenLastCalledWith('good');
        expect(tool(name)).toHaveAttribute('aria-pressed', 'false');
      },
    );

    it('should light the formats at the caret', async () => {
      const { editor } = await renderLoaded({ value: '**great** movie' });

      editor.commands.setTextSelection(3);
      await waitFor(() =>
        expect(tool('Bold')).toHaveAttribute('aria-pressed', 'true')
      );

      editor.commands.setTextSelection(9);
      await waitFor(() =>
        expect(tool('Bold')).toHaveAttribute('aria-pressed', 'false')
      );
    });

    it('should leave the focus in the field on a press', async () => {
      await renderLoaded();
      field().focus();
      const onblur = vi.fn();
      field().addEventListener('blur', onblur);

      await userEvent.click(tool('Bold'));

      expect(field()).toHaveFocus();
      expect(onblur).not.toHaveBeenCalled();
    });

    it('should be one tab stop, walked with the arrows', async () => {
      await renderLoaded();
      tool('Bold').focus();

      await userEvent.keyboard('{ArrowRight}');
      expect(tool('Italic')).toHaveFocus();

      await userEvent.keyboard('{End}');
      expect(tool('Markdown')).toHaveFocus();
      await waitFor(() =>
        expect(
          [...TOOLS, 'Markdown'].filter((name) => tool(name).tabIndex === 0),
        ).toEqual(['Markdown'])
      );
    });
  });

  describe('focus on opening', () => {
    beforeEach(() => mountElement('button').focus());

    it('should go to the end of the text', async () => {
      const { editor } = await renderLoaded({ value: 'one\n\ntwo' });

      await waitFor(() => expect(field()).toHaveFocus());
      expect(editor.state.selection.$from.parent.textContent).toBe('two');
      expect(editor.state.selection.$from.parentOffset).toBe(3);
    });

    it('should stay where the viewer moved it meanwhile', async () => {
      const other = mountElement('button');
      render(RichTextEditor, { props: toProps() });
      other.focus();
      await loadedRichTextEditor();

      expect(other).toHaveFocus();
    });
  });

  describe('while read-only', () => {
    it('should keep the focus and refuse the tools, then answer again', async () => {
      const onchange = vi.fn();
      const props = toProps({ value: 'good', onchange });
      const { rerender } = render(RichTextEditor, { props });
      const editor = await loadedRichTextEditor();
      field().focus();
      editor.commands.selectAll();

      await rerender({ ...props, isReadOnly: true });
      expect(field()).toHaveFocus();
      expect(field()).toHaveAttribute('contenteditable', 'false');
      expect(field()).toHaveAttribute('aria-readonly', 'true');
      // Without it a browser drops the focus of what it cannot edit.
      expect(field()).toHaveAttribute('tabindex', '0');

      expect(tool('Bold')).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(tool('Bold'));
      expect(onchange).not.toHaveBeenCalled();

      await rerender({ ...props, isReadOnly: false });
      expect(field()).toHaveAttribute('contenteditable', 'true');
      await userEvent.click(tool('Bold'));
      expect(onchange).toHaveBeenLastCalledWith('**good**');
    });
  });

  describe('Markdown toggle', () => {
    it('should show the same text as its source and back, and report nothing', async () => {
      const onchange = vi.fn();
      await renderLoaded({ value: 'so _good_', onchange });

      await userEvent.click(tool('Markdown'));
      expect(source()).toHaveValue('so _good_');
      expect(source()).toHaveAttribute('placeholder', PLACEHOLDER);
      expect(tool('Markdown')).toHaveAttribute('aria-pressed', 'true');

      await userEvent.click(tool('Markdown'));
      expect(field().querySelector('em')).toHaveTextContent('good');
      expect(tool('Markdown')).toHaveAttribute('aria-pressed', 'false');
      expect(onchange).not.toHaveBeenCalled();
    });

    it('should carry over what is written on either side', async () => {
      const onchange = vi.fn();
      const { editor } = await renderLoaded({ onchange });

      editor.commands.insertContent('Tom & @some_user');
      await userEvent.click(tool('Markdown'));
      expect(source()).toHaveValue('Tom & @some_user');

      await userEvent.type(source(), ' **ok**');
      expect(onchange).toHaveBeenLastCalledWith('Tom & @some_user **ok**');

      await userEvent.click(tool('Markdown'));
      expect(field().querySelector('strong')).toHaveTextContent('ok');
    });

    it('should open the next editor in the view picked last', async () => {
      const { unmount } = await renderLoaded();
      await userEvent.click(tool('Markdown'));
      unmount();

      const next = render(RichTextEditor, { props: toProps() });
      expect(source()).toBeInstanceOf(HTMLTextAreaElement);
      expect(tool('Bold')).toHaveAttribute('aria-disabled', 'false');
      await waitFor(() =>
        expect(tool('Markdown')).toHaveAttribute('aria-disabled', 'false')
      );
      await userEvent.click(tool('Markdown'));
      next.unmount();

      await renderLoaded();
      expect(tool('Markdown')).toHaveAttribute('aria-pressed', 'false');
    });

    it('should keep the focus in the text, or on itself', async () => {
      const { editor } = await renderLoaded({ value: 'good' });
      field().focus();

      await userEvent.click(tool('Markdown'));
      expect(source()).toHaveFocus();
      expect(source().selectionStart).toBe(4);

      await userEvent.click(tool('Markdown'));
      expect(editor.view.dom).toHaveFocus();

      tool('Markdown').focus();
      await nextFrame();
      expect(tool('Markdown')).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(source()).toBeInstanceOf(HTMLTextAreaElement);
      expect(tool('Markdown')).toHaveFocus();
    });

    it('should refuse a press until the editor has loaded', async () => {
      render(RichTextEditor, { props: toProps() });

      expect(tool('Markdown')).toHaveAttribute('aria-disabled', 'true');
      tool('Markdown').click();

      await loadedRichTextEditor();
      expect(tool('Markdown')).toHaveAttribute('aria-pressed', 'false');
      expect(tool('Markdown')).toHaveAttribute('aria-disabled', 'false');
    });
  });

  describe('a text the editor would change', () => {
    const REASON = "The editor can't show this text without changing it.";
    const blockedToggle = () => tool(`Markdown, ${REASON}`);

    it('should open as its Markdown, with the toggle blocked and the reason told', async () => {
      const warn = silenceWarnings();
      const onchange = vi.fn();
      render(HintHost);
      await renderSource({ value: '# Title', onchange });

      expect(source()).toHaveValue('# Title');
      expect(blockedToggle()).toHaveAttribute('aria-pressed', 'true');
      expect(blockedToggle()).toHaveAttribute('aria-disabled', 'true');
      expect(await hoverTooltipLines(blockedToggle())).toEqual([REASON]);

      await userEvent.click(blockedToggle());
      expect(source()).toHaveValue('# Title');
      expect(onchange).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    });

    it('should leave the stored choice as it was', async () => {
      const { unmount } = render(RichTextEditor, {
        props: toProps({ value: '# Title' }),
      });
      await waitFor(() => expect(blockedToggle()).toBeVisible());
      unmount();

      await renderLoaded();
      expect(tool('Markdown')).toHaveAttribute('aria-pressed', 'false');
    });

    it('should follow the text as it is written, without leaving the source', async () => {
      await renderSource({ value: '# Title' });

      await userEvent.type(source(), '{Delete}', {
        initialSelectionStart: 0,
        initialSelectionEnd: 2,
      });
      expect(source()).toHaveValue('Title');
      expect(tool('Markdown')).toHaveAttribute('aria-disabled', 'false');

      await userEvent.type(source(), ' `code`');
      expect(blockedToggle()).toBeVisible();
    });

    it('should show formatted once it can be, leaving that as the choice', async () => {
      await renderSource({ value: '# Title' });
      await userEvent.clear(source());
      await userEvent.type(source(), '**Title**');

      await userEvent.click(tool('Markdown'));

      expect(field().querySelector('strong')).toHaveTextContent('Title');
      expect(isSourceStored()).toBe(false);
    });

    it('should take the focus on opening, at its end', async () => {
      onTestFinished(() => {
        vi.restoreAllMocks();
      });
      const focus = vi.spyOn(HTMLTextAreaElement.prototype, 'focus');
      const select = vi.spyOn(
        HTMLTextAreaElement.prototype,
        'setSelectionRange',
      );
      mountElement('button').focus();
      await renderSource({ value: '# Title' });

      expect(source()).toHaveFocus();
      expect(source().selectionStart).toBe('# Title'.length);
      // A browser scrolls to the caret as the focus finds it.
      expect(select).toHaveBeenCalledBefore(focus);
      expect(focus).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe('tools in the Markdown source', () => {
    it.each([
      ['Bold', '**good**'],
      ['Italic', '*good*'],
      ['Strikethrough', '~~good~~'],
      ['Spoiler', '[spoiler]good[/spoiler]'],
      ['List', '- good'],
      ['Quote', '> good'],
    ])(
      'should write %s as %s and keep the words selected',
      async (name, markdown) => {
        const onchange = vi.fn();
        await renderSource({ value: '`x`\ngood', onchange });
        source().focus();
        selectIn(source(), 'good');
        source().scrollTop = 7;

        await userEvent.click(tool(name));

        expect(onchange).toHaveBeenLastCalledWith(`\`x\`\n${markdown}`);
        expect(source()).toHaveValue(`\`x\`\n${markdown}`);
        expect(source()).toHaveFocus();
        expect(selectedIn(source())).toBe('good');
        expect(source().scrollTop).toBe(7);
        expect(tool(name)).toHaveAttribute('aria-pressed', 'false');
      },
    );

    // jsdom has no `execCommand`, whose edit a browser can undo.
    it("should write through the browser's own editing, over no more than the words", async () => {
      const execCommand = vi.fn(
        (_command: string, _ui: boolean, text: string) => {
          expect(source()).toHaveFocus();
          expect(selectedIn(source())).toBe('good');
          source().setRangeText(text);
          source().dispatchEvent(new InputEvent('input', { bubbles: true }));
          return true;
        },
      );
      Object.assign(document, { execCommand });
      onTestFinished(() =>
        void Reflect.deleteProperty(document, 'execCommand')
      );
      const onchange = vi.fn();
      await renderSource({ value: '`x`\ngood one', onchange });
      selectIn(source(), 'good');

      await userEvent.click(tool('Bold'));

      expect(execCommand).toHaveBeenCalledExactlyOnceWith(
        'insertText',
        false,
        '**good**',
      );
      expect(source()).toHaveValue('`x`\n**good** one');
      expect(selectedIn(source())).toBe('good');
      expect(onchange).toHaveBeenCalledExactlyOnceWith('`x`\n**good** one');
    });
  });

  describe('when the editor does not load', () => {
    const failure = new Error('Failed to fetch dynamically imported module');
    const fail = () => {
      throw failure;
    };

    const renderFailed = async (
      props?: Partial<RichTextEditorProps>,
      starterKit: () => object = fail,
    ) => {
      const printed = vi.spyOn(console, 'error').mockImplementation(NOOP_FN);
      vi.doMock('@tiptap/starter-kit', starterKit);
      onTestFinished(() => {
        vi.doUnmock('@tiptap/starter-kit');
        printed.mockRestore();
      });
      await renderSource(props);

      return printed;
    };

    it('should give a plain field of four rows, and tell the console why', async () => {
      const onchange = vi.fn();
      const printed = await renderFailed({ value: 'so', onchange });

      expect(source()).toHaveAttribute('rows', '4');
      expect(printed).toHaveBeenCalledOnce();

      await userEvent.type(source(), ' good');
      expect(onchange).toHaveBeenLastCalledWith('so good');
    });

    it('should do the same for an error in building it', async () => {
      const printed = await renderFailed({ value: 'so' }, () => ({
        default: { configure: fail },
      }));

      expect(source()).toHaveValue('so');
      expect(printed.mock.calls.flat()).toContain(failure);
    });

    it('should let the tools answer, the toggle being on and blocked without a reason', async () => {
      const onchange = vi.fn();
      await renderFailed({ onchange });

      await userEvent.click(tool('Bold'));
      expect(onchange).toHaveBeenLastCalledWith('****');
      expect(source().selectionStart).toBe(2);
      expect(tool('Markdown')).toHaveAttribute('aria-pressed', 'true');
      expect(tool('Markdown')).toHaveAttribute('aria-disabled', 'true');
      expect(isSourceStored()).toBe(false);
    });
  });

  it('should keep the focus of a read-only source and refuse the tools', async () => {
    const onchange = vi.fn();
    const props = toProps({ value: '# Title', onchange });
    const { rerender } = render(RichTextEditor, { props });
    await waitFor(() => expect(source()).toHaveValue('# Title'));
    source().focus();

    await rerender({ ...props, isReadOnly: true });
    await userEvent.click(tool('Bold'));
    await userEvent.keyboard('x');

    expect(source()).toHaveAttribute('readonly');
    expect(source()).toHaveFocus();
    expect(onchange).not.toHaveBeenCalled();
    expect(tool('Markdown')).toHaveAttribute('aria-disabled', 'true');
  });
});
