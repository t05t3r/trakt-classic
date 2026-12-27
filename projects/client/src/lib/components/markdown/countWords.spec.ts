import { describe, expect, it } from 'vitest';
import { countWords } from './countWords.ts';

describe('util: countWords', () => {
  it.each([
    ['nothing', '', 0],
    ['punctuation alone', '... !? -', 0],
    ['words between punctuation', 'Well, it was "great"!', 4],
    ['a word with an apostrophe', "It wasn't good", 3],
    ['words without spaces between them', 'これは映画です', 4],
  ])('should count %s', (_, markdown, count) => {
    expect(countWords(markdown)).toBe(count);
  });

  it.each([
    ['a mark that cuts a word in two', 'wo**rd** one', 2],
    ['a spoiler that cuts a word in two', 'wo[spoiler]rd[/spoiler] one', 2],
    ['a backslash in a word', 'snake\\_case one', 2],
    ['paragraphs', 'one\n\ntwo', 2],
    ['lines', 'one\ntwo', 2],
    ['list items', '- one\n- two\n  - three', 3],
    ['a line and the quote after it', 'one\n> two', 2],
  ])('should count the words that %s holds', (_, markdown, count) => {
    expect(countWords(markdown)).toBe(count);
  });

  it.each([
    ['spoiler tags', '[spoiler]one two[/spoiler]', 2],
    ['a spoiler tag without a partner', '[spoiler]one two', 2],
    ["a link's address", '[one two](https://trakt.tv/movies/heat)', 2],
    ['an empty line', 'one\n\n&nbsp;\n\ntwo', 2],
  ])('should not count %s', (_, markdown, count) => {
    expect(countWords(markdown)).toBe(count);
  });

  it('should count a mention as one word, whatever its name holds', () => {
    expect(countWords('@speed-demon-x agreed')).toBe(2);
    expect(countWords('@sean, @ana_b')).toBe(2);
  });
});
