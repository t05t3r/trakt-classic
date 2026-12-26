import { Marked, type Token } from 'marked';
import { describe, expect, it } from 'vitest';
import { spoilerExtension } from './spoilerExtension.ts';

const marked = new Marked(spoilerExtension());

function types(tokens: Token[]): string[] {
  return tokens.map(({ type }) => type);
}

function inlineTokens(markdown: string): Token[] {
  const block = marked.lexer(markdown).at(0);
  if (!block || !('tokens' in block)) return [];
  return block.tokens ?? [];
}

describe('spoilerExtension', () => {
  it('should match the start of a spoiler tag', () => {
    const tokens = inlineTokens('before [spoiler]hidden[/spoiler] after');

    expect(types(tokens)).toEqual([
      'text',
      'spoilerTag',
      'text',
      'spoilerTag',
      'text',
    ]);
  });

  it('should match a spoiler tag', () => {
    const tokens = inlineTokens('[spoiler]test[/spoiler]');

    expect(tokens).toEqual([
      { type: 'spoilerTag', raw: '[spoiler]', text: '[spoiler]' },
      expect.objectContaining({ type: 'text', text: 'test' }),
      { type: 'spoilerTag', raw: '[/spoiler]', text: '[/spoiler]' },
    ]);
  });

  it('should take the spaces inside a tag with it, and leave the others', () => {
    const tokens = inlineTokens('a [spoiler]  b  [/spoiler] c');

    expect(tokens.map(({ raw }) => raw)).toEqual([
      'a ',
      '[spoiler]  ',
      'b',
      '  [/spoiler]',
      ' c',
    ]);
  });

  it('should not match another tag', () => {
    const tokens = inlineTokens('[bold]test[/bold]');

    expect(types(tokens)).not.toContain('spoilerTag');
  });

  it('should match a multiline spoiler tag', () => {
    const content = 'line 1\nline 2';
    const tokens = inlineTokens(`[spoiler]${content}[/spoiler]`);

    expect(types(tokens)).toEqual(['spoilerTag', 'text', 'spoilerTag']);
    expect(tokens.at(1)).toEqual(expect.objectContaining({ text: content }));
  });

  it('should lex the markdown inside a spoiler tag', () => {
    const tokens = inlineTokens('[spoiler]a *twist*[/spoiler]');

    expect(tokens).toEqual([
      expect.objectContaining({ type: 'spoilerTag' }),
      expect.objectContaining({ type: 'text', text: 'a ' }),
      expect.objectContaining({ type: 'em', text: 'twist' }),
      expect.objectContaining({ type: 'spoilerTag' }),
    ]);
  });

  it.each(['[spoiler]', '[/spoiler]'])(
    'should read %s with an address after it as a tag, not as the text of a link',
    (tag) => {
      const tokens = inlineTokens(`a${tag}(https://a.b) c`);

      expect(tokens.map(({ raw }) => raw).join('')).toBe(
        `a${tag}(https://a.b) c`,
      );
      expect(types(tokens)).toContain('spoilerTag');
      expect(tokens.filter(({ type }) => type === 'link')).toEqual([
        expect.objectContaining({ text: 'https://a.b' }),
      ]);
    },
  );

  it('should add no renderer', () => {
    const extension = spoilerExtension();

    expect(extension).not.toHaveProperty('renderer');
    expect(extension.extensions).toHaveLength(1);
    expect(extension.extensions?.at(0)).not.toHaveProperty('renderer');
  });
});
