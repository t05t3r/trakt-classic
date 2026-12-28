import { createEmptyRichTextEditor } from '$test/beds/rich-text/createEmptyRichTextEditor.ts';
import { stubRangeRects } from '$test/beds/rich-text/stubRangeRects.ts';
import type { Editor } from '@tiptap/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRichTextEditor } from './createRichTextEditor.ts';
import { setMarkdown } from './setMarkdown.ts';
import { toSentMarkdown } from './toSentMarkdown.ts';

let editor: Editor;

function roundTrip(markdown: string) {
  setMarkdown(editor, markdown);

  return toSentMarkdown(editor.getMarkdown());
}

describe('util: createRichTextEditor', () => {
  beforeEach(async () => {
    editor = await createEmptyRichTextEditor();
  });

  it.each([
    ['plain text', 'Great movie'],
    ['bold and italic', 'It was **great** and *fun*'],
    ['spoiler', 'He is [spoiler]the killer[/spoiler]'],
    ['spoiler around bold', 'He is [spoiler]**the** killer[/spoiler]'],
    ['link', 'See [this](https://trakt.tv/movies/heretic-2024)'],
    ['bullet list', '- one\n- two'],
    ['quote', '> so good'],
    ['paragraphs', 'one\n\ntwo'],
    ['ordered list', '1. one\n2. two'],
    ['strikethrough', '~~nope~~'],
  ])('should keep %s intact', (_name, markdown) => {
    expect(roundTrip(markdown)).toBe(markdown);
  });

  it('should keep single line breaks', () => {
    const result = roundTrip('one\ntwo');

    expect(result.replace(/ +\n/, '\n')).toBe('one\ntwo');
  });

  it('should return an empty string for an empty document', () => {
    expect(roundTrip('')).toBe('');
  });

  it.each([
    ['heading', '<h1>Title</h1>'],
    ['rule', '<p>a</p><hr>'],
    ['code', '<pre><code>code</code></pre>'],
  ])('should make no %s', (_name, html) => {
    editor.commands.setContent(html);

    expect(editor.getHTML()).not.toMatch(/<(h1|hr|pre|code)/);
  });

  it.each([
    ['https://trakt.tv', true],
    ['mailto:a@b.c', false],
    ['javascript:alert(1)', false],
  ])('should link %s: %s', (href, isLinked) => {
    roundTrip(`[this](${href})`);

    expect(editor.getHTML().includes(`href="${href}"`)).toBe(isLinked);
  });

  it.each([
    ['list', '- one\n- two'],
    ['quote', '> so good'],
  ])('should end with a %s, and leave it on Enter', (_name, markdown) => {
    setMarkdown(editor, markdown);
    expect(editor.state.doc.childCount).toBe(1);

    editor.commands.focus('end');
    editor.commands.keyboardShortcut('Enter');
    editor.commands.keyboardShortcut('Enter');
    editor.commands.insertContent('after');

    expect(toSentMarkdown(editor.getMarkdown())).toBe(`${markdown}\n\nafter`);
  });

  describe('an address that stands as itself', () => {
    // Types words over others.
    const correct = (words: string, others: string) => {
      const from = 1 + editor.state.doc.textContent.indexOf(words);
      editor.view.dispatch(
        editor.state.tr.insertText(others, from, from + words.length),
      );
    };

    it.each([
      ['http://exmaple.com/a_b', 'http://example.com/a_b'],
      ['www.exmaple.com/a', 'www.example.com/a'],
      ['<http://exmaple.com/a>', 'http://example.com/a'],
      ['[http://exmaple.com/a](http://exmaple.com/a)', 'http://example.com/a'],
      [
        '[http://exmaple.com/a\\_b](http://exmaple.com/a_b)',
        'http://example.com/a_b',
      ],
      ['[www.exmaple.com/a](http://www.exmaple.com/a)', 'www.example.com/a'],
    ])('should lead where it reads once %s is corrected', (typed, sent) => {
      setMarkdown(editor, `See ${typed} now`);
      correct('exmaple', 'example');

      expect(toSentMarkdown(editor.getMarkdown())).toBe(`See ${sent} now`);
    });

    it('should lead where it reads once a pasted one is cut', () => {
      editor.view.pasteText(
        'https://example.com/a?utm=b',
        new Event('paste') as ClipboardEvent,
      );
      correct('?utm=b', '');

      expect(toSentMarkdown(editor.getMarkdown())).toBe(
        'https://example.com/a',
      );
    });

    it.each([
      [
        'a named link',
        '[the exmaple list](https://a.b/c)',
        '[the example list](https://a.b/c)',
      ],
      [
        'one with a title',
        '[http://exmaple.com](http://exmaple.com "t")',
        '[http://example.com](http://exmaple.com "t")',
      ],
      [
        'one within the site',
        '[/lists/exmaple/a](/lists/exmaple/a)',
        '[/lists/example/a](/lists/exmaple/a)',
      ],
    ])('should leave %s its address', (_, typed, sent) => {
      setMarkdown(editor, `See ${typed} now`);
      correct('exmaple', 'example');

      expect(toSentMarkdown(editor.getMarkdown())).toBe(`See ${sent} now`);
    });
  });

  describe('on android', () => {
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      document.body.replaceChildren();
    });

    it('should autofocus at the end without a mismatched transaction', async () => {
      stubRangeRects();
      vi.stubGlobal('navigator', {
        ...navigator,
        userAgent: 'Mozilla/5.0 (Linux; Android 10; K) Chrome/155.0.0.0',
      });
      vi.useFakeTimers({ toFake: ['setTimeout'] });

      const element = document.createElement('div');
      document.body.append(element);

      const editor = await createRichTextEditor({
        element,
        placeholder: '',
        label: '',
        shouldFocus: () => true,
        onUpdate: () => {},
        onTransaction: () => {},
      });
      setMarkdown(editor, '- one\n- two');

      expect(() => vi.runAllTimers()).not.toThrow();
      expect(editor.state.selection.from).toBe(
        editor.state.doc.content.size - 3,
      );
    });
  });
});
