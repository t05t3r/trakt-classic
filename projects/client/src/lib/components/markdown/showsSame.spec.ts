import { describe, expect, it } from 'vitest';
import { showsSame } from './showsSame.ts';

describe('util: showsSame', () => {
  it.each([
    ['the same text', 'so good', 'so good'],
    [
      'another mark for the same look',
      '_it_ was __great__',
      '*it* was **great**',
    ],
    ['another marker for the same list', '* a\n* b', '- a\n- b'],
    ['a backslash that prints nothing', 'a \\_ b \\* c', 'a _ b * c'],
    ['space around it', '\n so good \n\n', 'so good'],
    ['empty lines around it', '&nbsp;\n\nso good\n\n&nbsp;', 'so good'],
  ])('should see no difference in %s', (_, one, other) => {
    expect(showsSame(one, other)).toBe(true);
  });

  it.each([
    ['a word', 'so good', 'so bad'],
    ['a mark', 'so **good**', 'so good'],
    ['a spoiler', '[spoiler]good[/spoiler]', 'good'],
    ['a line break', 'so\ngood', 'so good'],
    ['an empty line between paragraphs', 'a\n\n&nbsp;\n\nb', 'a\n\nb'],
    ["a link's address", '[a](https://a.com)', '[a](https://b.com)'],
    ['a mention', '@some_user', '@some\\_user'],
  ])('should see a difference in %s', (_, one, other) => {
    expect(showsSame(one, other)).toBe(false);
  });
});
