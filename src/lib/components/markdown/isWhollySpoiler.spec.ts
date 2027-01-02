import { describe, expect, it } from 'vitest';
import { isWhollySpoiler } from './isWhollySpoiler.ts';

describe('isWhollySpoiler', () => {
  it.each([
    { name: 'one pair of tags', text: '[spoiler]He dies[/spoiler]' },
    {
      name: 'a pair over several paragraphs',
      text: '[spoiler]He\n\ndies[/spoiler]',
    },
    {
      name: 'several pairs with nothing but space between',
      text: ' [spoiler]He[/spoiler]\n\n[spoiler]dies[/spoiler]\n',
    },
    {
      name: 'pairs with a written empty line between',
      text: '[spoiler]He[/spoiler]\n\n&nbsp;\n\n[spoiler]dies[/spoiler]',
    },
    { name: 'a pair in bold', text: '**[spoiler]He dies[/spoiler]**' },
    { name: 'a pair in a quote', text: '> [spoiler]He dies[/spoiler]' },
    { name: 'a pair in a list', text: '- [spoiler]He dies[/spoiler]' },
    {
      name: 'a pair inside another',
      text: '[spoiler]He [spoiler]really[/spoiler] dies[/spoiler]',
    },
    {
      name: 'a pair with a tag left open before it',
      text: '[spoiler]He\n\n[spoiler]dies[/spoiler]',
    },
    {
      name: 'a pair whose closing tag the parse loses',
      text: '[spoiler]he dies [source \\[/spoiler](https://a.b) z',
    },
  ])('should find all of a text in $name', ({ text }) => {
    expect(isWhollySpoiler(text)).toBe(true);
  });

  it.each([
    { name: 'words before the tags', text: 'So [spoiler]he dies[/spoiler]' },
    { name: 'words after the tags', text: '[spoiler]He dies[/spoiler] sadly' },
    {
      name: 'words between two pairs',
      text: '[spoiler]He[/spoiler] then [spoiler]dies[/spoiler]',
    },
    { name: 'a tag left open', text: '[spoiler]He dies' },
    {
      name: 'words before the tags in a list',
      text: '- So\n- [spoiler]he dies[/spoiler]',
    },
    {
      name: 'a second closing tag',
      text: '[spoiler]He dies[/spoiler][/spoiler]',
    },
    { name: 'nothing between the tags', text: '[spoiler] [/spoiler]' },
    { name: 'no tag', text: 'He dies' },
    { name: 'no text', text: ' ' },
  ])('should not count a text with $name', ({ text }) => {
    expect(isWhollySpoiler(text)).toBe(false);
  });
});
