import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { silenceWarnings } from '$test/beds/console/silenceWarnings.ts';
import { createEmptyRichTextEditor } from '$test/beds/rich-text/createEmptyRichTextEditor.ts';
import { describe, expect, it, vi } from 'vitest';
import { keepsText } from './keepsText.ts';

describe('util: keepsText', () => {
  it.each([
    ['nothing', ''],
    ['an ampersand', 'Tom & Jerry <3'],
    ['line breaks', 'one\ntwo  \nthree\\\nfour'],
    ['other marks for the same look', '_it_ was __great__'],
    ['another list marker', '* a\n* b'],
    ['a numbered list', '3. a\n4. b'],
    ['a quote', '> so\n> good\n\nafter'],
    ['a mention with an underscore', 'a_b @some_user'],
    ['spoilers', '[spoiler]x **y**[/spoiler] z [SPOILER]x[/SPOILER]'],
    ['a spoiler over paragraphs', '[spoiler]one\n\ntwo[/spoiler] end'],
    ['bare addresses', 'www.trakt.tv and http://trakt.tv/a_b.'],
    ['a link named by its address', '[http://a.b/c](http://a.b/c) x'],
    ['a link named by a part of it', '[a.b/c](https://a.b/c) x'],
    ['a refused link', '[a](javascript:alert(1))'],
    ['space around the text', '\n\nso good  \n'],
    ['empty lines the editor wrote', 'a\n\n\n\n&nbsp;\n\nb'],
  ])('should keep %s', async (_, markdown) => {
    expect(keepsText(await createEmptyRichTextEditor(), markdown)).toBe(true);
  });

  it.each([
    ['a heading', '# Title\n\ntext'],
    ['a rule', 'a\n\n---\n\nb'],
    ['inline code', 'some `code` here'],
    ['a code block', '```\ncode\n```'],
    ['a table', 'a | b\n--|--\n1 | 2'],
    ['a task', '- [ ] task'],
    ['an image', '![poster](https://trakt.tv/a.png)'],
    ['an HTML tag', 'a <b>c</b> d'],
    ['a typed entity', 'Tom &amp; Jerry'],
    ['a nesting too deep to read', `${'>'.repeat(20_000)} https://a.b`],
  ])('should not keep %s, and log nothing', async (_, markdown) => {
    const editor = await createEmptyRichTextEditor();
    const warn = silenceWarnings();

    expect(keepsText(editor, markdown)).toBe(false);
    expect(warn).not.toHaveBeenCalled();
  });

  it('should not keep a text whose reading fails with an error of any name', async () => {
    const editor = await createEmptyRichTextEditor();
    vi.spyOn(assertDefined(editor.markdown), 'parse').mockImplementation(() => {
      throw new Error('too much recursion');
    });

    expect(keepsText(editor, 'so good')).toBe(false);
  });
});
