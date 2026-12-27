import { describe, expect, it } from 'vitest';
import { replaceAddresses } from './replaceAddresses.ts';

const mark = (markdown: string) =>
  replaceAddresses(markdown, (address) => `‹${address}›`);

describe('util: replaceAddresses', () => {
  it.each([
    [
      'see https://a.b/c, or (www.d.e).',
      'see ‹https://a.b/c›, or (‹www.d.e›).',
    ],
    ['https://a.b/c https://a.b/c/d', '‹https://a.b/c› ‹https://a.b/c/d›'],
    [
      '> **https://a.b**\n>\n> - [spoiler]http://c.d[/spoiler]',
      '> **‹https://a.b›**\n>\n> - [spoiler]‹http://c.d›[/spoiler]',
    ],
    ['<https://a.b> c', '‹<https://a.b>› c'],
    [
      '[https://a.b](https://a.b) https://a.b',
      '[https://a.b](https://a.b) ‹https://a.b›',
    ],
    [
      '[<https://a.b>](https://c.d) https://e.f <https://a.b>',
      '[<https://a.b>](https://c.d) ‹https://e.f› ‹<https://a.b>›',
    ],
  ])('should replace the addresses of %j', (markdown, replaced) => {
    expect(mark(markdown)).toBe(replaced);
  });

  it.each([
    ['a text without one', 'so good'],
    ['a named link', '[here](https://a.b)'],
    ['what is no address', 'https:// and www'],
    ['a nesting too deep to read', `${'>'.repeat(20_000)} https://a.b`],
  ])('should leave %s as it is', (_name, markdown) => {
    expect(mark(markdown)).toBe(markdown);
  });
});
