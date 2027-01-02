import MarkdownBody from '#lib/components/markdown/MarkdownBody.svelte';
import { createEmptyRichTextEditor } from '#test/beds/rich-text/createEmptyRichTextEditor.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { keepsText } from './keepsText.ts';
import { toSentMarkdown } from './toSentMarkdown.ts';

async function sendTyped(text: string): Promise<string> {
  const editor = await createEmptyRichTextEditor();
  editor.commands.insertContent({ type: 'text', text });

  return toSentMarkdown(editor.getMarkdown());
}

const post = (markdown: string) => render(MarkdownBody, { markdown }).container;

const mentionsOf = (container: HTMLElement) =>
  [...container.querySelectorAll('.markdown-mention')]
    .map(({ textContent }) => textContent);

describe('util: toSentMarkdown', () => {
  it.each([
    ['__init__ is called', '\\_\\_init\\_\\_ is called'],
    ['a __b__ c', 'a \\_\\_b\\_\\_ c'],
    ['x__y z', 'x__y z'],
    ['snake_case_word', 'snake_case_word'],
    ['_private_var_', '\\_private_var\\_'],
    ['mail me a_b@c_d.com', 'mail me a_b@c_d.com'],
    ['a_ _b', 'a\\_ \\_b'],
    ['http://x.com/a_b_c', 'http://x.com/a_b_c'],
    ['foo_**bar**_baz', 'foo\\_\\*\\*bar\\*\\*\\_baz'],
    ['Tom & Jerry', 'Tom & Jerry'],
    ['I <3 this', 'I <3 this'],
    ['a literal &lt; here', 'a literal &lt; here'],
    ['a literal &amp; here', 'a literal &amp; here'],
    ['1 < 2 and 3 > 2', '1 < 2 and 3 > 2'],
    ['C:\\dir\\_tmp', 'C:\\\\dir\\\\\\_tmp'],
    ['2 * 3 * 4', '2 \\* 3 \\* 4'],
  ])('should send %s as %s, which shows as typed', async (typed, sent) => {
    expect(await sendTyped(typed)).toBe(sent);

    const posted = post(sent);
    expect(posted.textContent.trim()).toBe(typed);
    expect(posted.querySelector('strong, em, s, blockquote')).toBeNull();
  });

  it.each([
    ['@some_user hi', '@some_user hi', ['@some_user']],
    ['@john_ hi there', '@john_ hi there', ['@john_']],
    ['@_x_ and @a__b ok', '@\\_x_ and @a__b ok', ['@a__b']],
    ['@some_user_ _really_', '@some_user_ \\_really\\_', ['@some_user_']],
    ['@a_b: yes', '@a_b: yes', ['@a_b']],
    ['(@a_b)', '(@a_b)', ['@a_b']],
    ['it_s @x_y_z_', 'it_s @x_y_z_', ['@x_y_z_']],
  ])(
    'should send the mention in %s as %s',
    async (typed, sent, mentions) => {
      expect(await sendTyped(typed)).toBe(sent);

      const posted = post(sent);
      expect(posted.textContent.trim()).toBe(typed);
      expect(mentionsOf(posted)).toEqual(mentions);
    },
  );

  it.each([
    [
      'https://en.wikipedia.org/wiki/Heat_(1995_film)',
      'https://en.wikipedia.org/wiki/Heat_(1995_film)',
    ],
    ['https://youtu.be/ab-_cd', 'https://youtu.be/ab-_cd'],
    ['http://x.com/_a', 'http://x.com/_a'],
    ['https://x.com/a*b~c', 'https://x.com/a*b~c'],
    ['www.x.com/a[b]', 'www.x.com/a[b]'],
    ['https://x.com/_a_', 'https://x.com/_a'],
    ['https://x.com/a\\b', 'https://x.com/a\\b'],
  ])('should send the address %s as typed, linked', async (typed, linked) => {
    const sent = await sendTyped(`_so_ ${typed}, *${typed} _so_`);

    expect(sent).toBe(`\\_so\\_ ${typed}, \\*${typed} \\_so\\_`);
    const posted = post(sent);
    expect(posted.textContent.trim()).toBe(`_so_ ${typed}, *${typed} _so_`);
    expect([...posted.querySelectorAll('a')].map((a) => a.textContent))
      .toEqual([linked, linked]);
    expect(keepsText(await createEmptyRichTextEditor(), sent)).toBe(true);
  });

  it('should send an address a mark ends as typed', async () => {
    const editor = await createEmptyRichTextEditor();
    editor.commands.setContent(
      '<p><strong>https://x.com/a_(b)</strong> https://x.com/a_(b)_c</p>',
    );

    expect(toSentMarkdown(editor.getMarkdown())).toBe(
      '**https://x.com/a_(b)** https://x.com/a_(b)_c',
    );
  });

  it('should send an address as typed after a link that shows the same one', async () => {
    const editor = await createEmptyRichTextEditor();
    editor.commands.setContent(
      '<p><a href="https://youtu.be/ab-_cd">https://youtu.be/ab-_cd</a> https://youtu.be/ab-_cd</p>',
    );

    expect(toSentMarkdown(editor.getMarkdown())).toBe(
      '[https://youtu.be/ab-\\_cd](https://youtu.be/ab-_cd) https://youtu.be/ab-_cd',
    );
  });

  it('should send spoiler tags typed by hand as tags', async () => {
    const sent = await sendTyped('he is [spoiler]dead[/Spoiler]');

    expect(sent).toBe('he is [spoiler]dead[/Spoiler]');
  });

  it('should drop the empty lines around the text, and no typed entity', async () => {
    expect(toSentMarkdown('&nbsp;\n\nso good\n\n\n\n&nbsp;')).toBe('so good');
    expect(await sendTyped('a &nbsp;')).toBe('a &nbsp;');
  });
});
