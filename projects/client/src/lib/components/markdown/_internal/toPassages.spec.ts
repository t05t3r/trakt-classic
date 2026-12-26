import { describe, expect, it } from 'vitest';
import type { MarkdownNode } from './MarkdownNode.ts';
import { toMarkdownNodes } from './toMarkdownNodes.ts';

type Nodes = ReadonlyArray<MarkdownNode>;

const text = (value: string): MarkdownNode => ({ kind: 'text', text: value });
const strong = (...children: Nodes): MarkdownNode => ({
  kind: 'strong',
  children,
});
const paragraph = (...children: Nodes): MarkdownNode => ({
  kind: 'paragraph',
  children,
});
const link = (...children: Nodes): MarkdownNode => ({
  kind: 'link',
  href: 'https://a.b',
  children,
});
const spoiler = (passage: number, ...children: Nodes): MarkdownNode => ({
  kind: 'spoiler',
  passage,
  children,
});

describe('toPassages', () => {
  it('should hide each paragraph a spoiler runs over as one passage, in place of its tags', () => {
    expect(toMarkdownNodes('[spoiler]one\n\ntwo\n\nthree[/spoiler]')).toEqual([
      paragraph(spoiler(0, text('one'))),
      paragraph(spoiler(0, text('two'))),
      paragraph(spoiler(0, text('three'))),
    ]);
  });

  it('should leave the text outside the tags in clear', () => {
    expect(toMarkdownNodes('a [spoiler]b\n\nc[/spoiler] d\n\ne')).toEqual([
      paragraph(text('a '), spoiler(0, text('b'))),
      paragraph(spoiler(0, text('c')), text(' d')),
      paragraph(text('e')),
    ]);
  });

  it('should hide the items of a list and the paragraphs of a quote', () => {
    const markdown =
      '[spoiler]one\n\n- first\n- second\n\n> quoted\n\nend[/spoiler]';

    expect(toMarkdownNodes(markdown)).toEqual([
      paragraph(spoiler(0, text('one'))),
      {
        kind: 'list',
        ordered: false,
        children: [
          { kind: 'listItem', children: [spoiler(0, text('first'))] },
          { kind: 'listItem', children: [spoiler(0, text('second'))] },
        ],
      },
      { kind: 'quote', children: [paragraph(spoiler(0, text('quoted')))] },
      paragraph(spoiler(0, text('end'))),
    ]);
  });

  it('should hide a line of mixed markdown behind one reveal', () => {
    expect(toMarkdownNodes('[spoiler]a **b** @c\nd\n\ne[/spoiler]')).toEqual([
      paragraph(
        spoiler(
          0,
          text('a '),
          strong(text('b')),
          text(' '),
          { kind: 'mention', text: '@c' },
          { kind: 'break' },
          text('d'),
        ),
      ),
      paragraph(spoiler(0, text('e'))),
    ]);
  });

  it('should hide only the part of a bold text that stands after the tag', () => {
    expect(toMarkdownNodes('**a [spoiler]b** c\n\nd[/spoiler]')).toEqual([
      paragraph(
        strong(text('a '), spoiler(0, text('b'))),
        spoiler(0, text(' c')),
      ),
      paragraph(spoiler(0, text('d'))),
    ]);
  });

  it.each([
    { markdown: '[spoiler]\n\na\n\n[/spoiler]', place: 'paragraphs' },
    { markdown: '**[spoiler]**\n\na\n\n[/spoiler]', place: 'bold text' },
  ])('should leave no empty line for tags in $place of their own', ({
    markdown,
  }) => {
    expect(toMarkdownNodes(markdown)).toEqual([
      paragraph(spoiler(0, text('a'))),
    ]);
  });

  it('should drop the line breaks beside the tags', () => {
    expect(toMarkdownNodes('[spoiler]\na\n\nb\n[/spoiler]')).toEqual([
      paragraph(spoiler(0, text('a'))),
      paragraph(spoiler(0, text('b'))),
    ]);
  });

  it('should put no reveal over an empty line', () => {
    expect(toMarkdownNodes('[spoiler]a\n\n&nbsp;\n\nb[/spoiler]')).toEqual([
      paragraph(spoiler(0, text('a'))),
      paragraph(text('\u00A0')),
      paragraph(spoiler(0, text('b'))),
    ]);
  });

  it.each([
    { markdown: '[spoiler]a\n\nb', first: '[spoiler]a', last: 'b' },
    {
      markdown: 'a[/spoiler]\n\n[spoiler]b',
      first: 'a[/spoiler]',
      last: '[spoiler]b',
    },
    {
      markdown: '[spoiler] a\n\n[spoiler]b',
      first: '[spoiler] a',
      last: '[spoiler]b',
    },
  ])('should keep a tag with no partner as text in $markdown', ({
    markdown,
    first,
    last,
  }) => {
    const nodes = toMarkdownNodes(markdown);

    expect(nodes.map(printedText)).toEqual([first, last]);
    expect(JSON.stringify(nodes)).not.toContain('"spoiler"');
  });

  it('should put the reveal around a link between the tags', () => {
    expect(toMarkdownNodes('[spoiler]a [b](https://a.b)\n\nc[/spoiler]'))
      .toEqual([
        paragraph(spoiler(0, text('a '), link(text('b')))),
        paragraph(spoiler(0, text('c'))),
      ]);
  });

  it('should hide a link whole when a tag stands in its text', () => {
    expect(toMarkdownNodes('[a [spoiler]b](https://a.b)\n\nc[/spoiler]'))
      .toEqual([
        paragraph(spoiler(0, link(text('a '), text('b')))),
        paragraph(spoiler(0, text('c'))),
      ]);
  });

  it('should take a spoiler between the tags into their passage', () => {
    const markdown = '[spoiler]a\n\nb [spoiler]c[/spoiler]\n\nd[/spoiler]';

    expect(toMarkdownNodes(markdown)).toEqual([
      paragraph(spoiler(0, text('a'))),
      paragraph(spoiler(0, text('b '), text('c'))),
      paragraph(spoiler(0, text('d'))),
    ]);
  });

  it.each([
    '[spoiler]a [spoiler]b[/spoiler] c[/spoiler]',
    '[spoiler]a\n\n[spoiler]b[/spoiler] c[/spoiler]',
    '[spoiler]a [spoiler]b\n\nb[/spoiler] c[/spoiler]',
    '[spoiler]a [spoiler]b[/spoiler]\n\nc[/spoiler]',
    '[spoiler]a [spoiler]b [spoiler]c[/spoiler] d[/spoiler]\n\n[/spoiler]',
    '**[spoiler]a [spoiler]b**[/spoiler] c[/spoiler]',
  ])('should hide a spoiler inside another with it in %j', (markdown) => {
    const nodes = toMarkdownNodes(markdown);

    expect(textInClear(nodes)).toBe('');
    expect(passagesOf(nodes)).toEqual([0]);
    expect(nodes.map(printedText).join()).not.toContain('spoiler]');
  });

  it.each([
    { markdown: 'x [spoiler]a [spoiler]b[/spoiler] y', hidden: 'a b' },
    { markdown: 'x [spoiler]a\n\n[spoiler]b[/spoiler] y', hidden: 'ab' },
    {
      markdown: 'x [spoiler]a [spoiler]b [spoiler]c[/spoiler] d[/spoiler] y',
      hidden: 'a b c d',
    },
  ])(
    'should end a spoiler left open at the next closing tag in $markdown',
    ({ markdown, hidden }) => {
      const nodes = toMarkdownNodes(markdown);

      expect(textInClear(nodes)).toBe('x  y');
      expect(hiddenText(nodes)).toBe(hidden);
      expect(passagesOf(nodes)).toEqual([0]);
    },
  );

  it('should keep a second closing tag as text', () => {
    expect(toMarkdownNodes('[spoiler]a[/spoiler] b[/spoiler]')).toEqual([
      paragraph(
        spoiler(0, text('a')),
        text(' b'),
        { kind: 'spoilerTag', text: '[/spoiler]' },
      ),
    ]);
  });

  it.each(['[spoiler] a [/spoiler]', '[spoiler] a\n\nb [/spoiler]'])(
    'should leave out the spaces inside the tags in %j',
    (markdown) => {
      const hidden = hiddenText(toMarkdownNodes(markdown));

      expect(hidden).toBe(hidden.trim());
    },
  );

  it.each([
    {
      name: 'a closing tag in a code span',
      markdown: '[spoiler]a `b[/spoiler]` c',
      hidden: 'a `b[/spoiler]`',
    },
    {
      name: 'a closing tag in an indented block',
      markdown: '[spoiler]a\n\n    b[/spoiler]\n\nc',
      hidden: 'ab[/spoiler]',
    },
    {
      name: 'an opening tag in an indented block',
      markdown: '    [spoiler]a\n\nb[/spoiler] c',
      hidden: '[spoiler]ab',
    },
    {
      name: 'two tags with only spaces between in a code span',
      markdown: '`a [spoiler] [/spoiler]` c',
      hidden: '`a [spoiler] [/spoiler]`',
    },
    {
      name: 'a pair and an opening tag in one code span',
      markdown: '`[spoiler]a[/spoiler] [spoiler]b`\n\nd[/spoiler] c',
      hidden: '`[spoiler]a[/spoiler] [spoiler]b`d',
    },
  ])('should pair $name, hiding all of what is printed as written', ({
    markdown,
    hidden,
  }) => {
    const nodes = toMarkdownNodes(markdown);

    expect(hiddenText(nodes)).toBe(hidden);
    expect(textInClear(nodes).trim()).toBe('c');
  });

  it.each([
    {
      markdown: '[spoiler](https://a.b)\n\nc[/spoiler]',
      nodes: [
        paragraph(
          spoiler(0, text('('), link(text('https://a.b')), text(')')),
        ),
        paragraph(spoiler(0, text('c'))),
      ],
    },
    {
      markdown: '[spoiler]c\n\nd[/spoiler](https://a.b)',
      nodes: [
        paragraph(spoiler(0, text('c'))),
        paragraph(
          spoiler(0, text('d')),
          text('('),
          link(text('https://a.b')),
          text(')'),
        ),
      ],
    },
  ])('should keep the tag when an address follows it in $markdown', ({
    markdown,
    nodes,
  }) => {
    expect(toMarkdownNodes(markdown)).toEqual(nodes);
  });

  it('should number each spoiler, one over several paragraphs once', () => {
    const markdown =
      '[spoiler]a[/spoiler] [spoiler]b\n\nc[/spoiler] [spoiler]d[/spoiler]';

    expect(toMarkdownNodes(markdown)).toEqual([
      paragraph(spoiler(0, text('a')), text(' '), spoiler(1, text('b'))),
      paragraph(spoiler(1, text('c')), text(' '), spoiler(2, text('d'))),
    ]);
  });
});

function printedText(node: MarkdownNode): string {
  if ('text' in node) return node.text;
  return 'children' in node ? node.children.map(printedText).join('') : '';
}

function textInClear(nodes: Nodes): string {
  return nodes.map((node) => {
    if (node.kind === 'spoiler') return '';
    return 'children' in node ? textInClear(node.children) : printedText(node);
  }).join('');
}

function spoilersOf(
  nodes: Nodes,
): Extract<MarkdownNode, { kind: 'spoiler' }>[] {
  return nodes.flatMap((node) => {
    if (node.kind === 'spoiler') return [node];
    return 'children' in node ? spoilersOf(node.children) : [];
  });
}

function hiddenText(nodes: Nodes): string {
  return spoilersOf(nodes).map(printedText).join('');
}

function passagesOf(nodes: Nodes): number[] {
  return [...new Set(spoilersOf(nodes).map(({ passage }) => passage))];
}
