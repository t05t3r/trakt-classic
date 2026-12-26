import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { describe, expect, it } from 'vitest';
import type { MarkdownNode } from './MarkdownNode.ts';
import { toMarkdownNodes } from './toMarkdownNodes.ts';

function bodyOf(variant: 'markdown' | 'xss'): string {
  return commentResponse({ id: 1, variant }).comment;
}

function text(value: string): MarkdownNode {
  return { kind: 'text', text: value };
}

const ADDRESS_LINK: MarkdownNode = {
  kind: 'link',
  href: 'https://a.b',
  children: [text('https://a.b')],
};

describe('toMarkdownNodes', () => {
  it('should keep strong, emphasis, links, lists and inline spoilers', () => {
    expect(toMarkdownNodes(bodyOf('markdown'))).toEqual([
      {
        kind: 'paragraph',
        children: [
          { kind: 'strong', children: [{ kind: 'text', text: 'Strong' }] },
          { kind: 'text', text: ', ' },
          { kind: 'emphasis', children: [{ kind: 'text', text: 'emphasis' }] },
          { kind: 'text', text: ' and a ' },
          {
            kind: 'link',
            href: 'https://trakt.tv',
            children: [{ kind: 'text', text: 'link' }],
          },
          { kind: 'text', text: '.' },
        ],
      },
      {
        kind: 'list',
        ordered: false,
        children: [
          { kind: 'listItem', children: [{ kind: 'text', text: 'first' }] },
          { kind: 'listItem', children: [{ kind: 'text', text: 'second' }] },
        ],
      },
      {
        kind: 'paragraph',
        children: [
          { kind: 'text', text: 'An inline ' },
          {
            kind: 'spoiler',
            passage: 0,
            children: [{ kind: 'text', text: 'hidden ending' }],
          },
          { kind: 'text', text: ' in a line.' },
        ],
      },
    ]);
  });

  it('should mark an ordered list', () => {
    expect(toMarkdownNodes('1. first\n2. second')).toEqual([
      expect.objectContaining({ kind: 'list', ordered: true }),
    ]);
  });

  it('should break a line at a single newline', () => {
    expect(toMarkdownNodes('one\ntwo')).toEqual([
      {
        kind: 'paragraph',
        children: [
          { kind: 'text', text: 'one' },
          { kind: 'break' },
          { kind: 'text', text: 'two' },
        ],
      },
    ]);
  });

  it('should render a heading as a bold paragraph', () => {
    expect(toMarkdownNodes('# A *big* title')).toEqual([
      {
        kind: 'paragraph',
        children: [
          {
            kind: 'strong',
            children: [
              { kind: 'text', text: 'A ' },
              { kind: 'emphasis', children: [{ kind: 'text', text: 'big' }] },
              { kind: 'text', text: ' title' },
            ],
          },
        ],
      },
    ]);
  });

  it('should keep markdown inside an inline spoiler', () => {
    expect(toMarkdownNodes('[spoiler]a **twist**[/spoiler]')).toEqual([
      {
        kind: 'paragraph',
        children: [
          {
            kind: 'spoiler',
            passage: 0,
            children: [
              { kind: 'text', text: 'a ' },
              { kind: 'strong', children: [{ kind: 'text', text: 'twist' }] },
            ],
          },
        ],
      },
    ]);
  });

  it.each([
    '[Spoiler]x[/SPOILER]',
    '[SPOILER] x [/Spoiler]',
  ])('should read the tags in any case in %j', (markdown) => {
    expect(toMarkdownNodes(markdown)).toEqual([
      {
        kind: 'paragraph',
        children: [{ kind: 'spoiler', passage: 0, children: [text('x')] }],
      },
    ]);
  });

  it('should keep an escaped character as text', () => {
    expect(toMarkdownNodes('\\*not emphasis\\*')).toEqual([
      {
        kind: 'paragraph',
        children: [
          { kind: 'text', text: '*' },
          { kind: 'text', text: 'not emphasis' },
          { kind: 'text', text: '*' },
        ],
      },
    ]);
  });

  describe('for an unsafe body', () => {
    it('should give a script and raw HTML as text', () => {
      expect(toMarkdownNodes(bodyOf('xss'))).toEqual([
        {
          kind: 'paragraph',
          children: [{ kind: 'text', text: bodyOf('xss') }],
        },
      ]);
    });

    it('should give inline HTML as text', () => {
      expect(toMarkdownNodes('a <b>bold</b> word')).toEqual([
        {
          kind: 'paragraph',
          children: [
            { kind: 'text', text: 'a ' },
            { kind: 'text', text: '<b>' },
            { kind: 'text', text: 'bold' },
            { kind: 'text', text: '</b>' },
            { kind: 'text', text: ' word' },
          ],
        },
      ]);
    });

    it.each([
      'javascript:alert(1)',
      'data:text/html,hi',
      'mailto:a@b.c',
      '/movies/heretic',
    ])('should give a link to %s as its raw text', (href) => {
      expect(toMarkdownNodes(`[*x*](${href})`)).toEqual([
        {
          kind: 'paragraph',
          children: [{ kind: 'text', text: `[*x*](${href})` }],
        },
      ]);
    });

    it.each(['http://trakt.tv', 'https://trakt.tv'])(
      'should keep a link to %s',
      (href) => {
        expect(toMarkdownNodes(`[x](${href})`)).toEqual([
          {
            kind: 'paragraph',
            children: [
              { kind: 'link', href, children: [{ kind: 'text', text: 'x' }] },
            ],
          },
        ]);
      },
    );

    it('should give any other block as its text', () => {
      expect(toMarkdownNodes('```\ncode\n```')).toEqual([
        {
          kind: 'paragraph',
          children: [{ kind: 'text', text: '```\ncode\n```' }],
        },
      ]);
    });
  });

  describe('for a deeply nested body', () => {
    it.each([
      { nesting: '40 quotes', markdown: `${'>'.repeat(40)}x` },
      {
        nesting: '40 strong markers',
        markdown: `${'**'.repeat(40)}x${'**'.repeat(40)}`,
      },
      { nesting: '10000 quotes', markdown: `${'>'.repeat(10000)}x` },
    ])('should give a body of $nesting as its text', ({ markdown }) => {
      expect(toMarkdownNodes(markdown)).toEqual([
        { kind: 'paragraph', children: [{ kind: 'text', text: markdown }] },
      ]);
    });

    it('should keep a body of three quotes as quotes', () => {
      expect(toMarkdownNodes('>>>x')).toEqual([
        {
          kind: 'quote',
          children: [{
            kind: 'quote',
            children: [{
              kind: 'quote',
              children: [{
                kind: 'paragraph',
                children: [{ kind: 'text', text: 'x' }],
              }],
            }],
          }],
        },
      ]);
    });

    it('should hide the body when it holds a spoiler', () => {
      const markdown = `${'>'.repeat(40)}[spoiler]x[/spoiler]`;

      expect(toMarkdownNodes(markdown)).toEqual([
        {
          kind: 'paragraph',
          children: [
            {
              kind: 'spoiler',
              passage: 0,
              children: [{ kind: 'text', text: markdown }],
            },
          ],
        },
      ]);
    });
  });

  it('should hide the whole raw text when the parse loses a tag', () => {
    const markdown = '[spoiler]he dies [source \\[/spoiler](https://a.b) z';

    expect(toMarkdownNodes(markdown)).toEqual([
      {
        kind: 'paragraph',
        children: [
          { kind: 'spoiler', passage: 0, children: [text(markdown)] },
        ],
      },
    ]);
  });

  it('should keep a quote over its blocks', () => {
    expect(toMarkdownNodes('> one\n>\n> two')).toEqual([
      {
        kind: 'quote',
        children: [
          { kind: 'paragraph', children: [{ kind: 'text', text: 'one' }] },
          { kind: 'paragraph', children: [{ kind: 'text', text: 'two' }] },
        ],
      },
    ]);
  });

  it('should keep a strikethrough over its inline children', () => {
    expect(toMarkdownNodes('~~gone *now*~~')).toEqual([
      {
        kind: 'paragraph',
        children: [
          {
            kind: 'strikethrough',
            children: [
              { kind: 'text', text: 'gone ' },
              { kind: 'emphasis', children: [{ kind: 'text', text: 'now' }] },
            ],
          },
        ],
      },
    ]);
  });

  it('should drop a reference-link definition', () => {
    expect(toMarkdownNodes('[a][r]\n\n[r]: https://a.b')).toEqual([
      {
        kind: 'paragraph',
        children: [
          {
            kind: 'link',
            href: 'https://a.b',
            children: [{ kind: 'text', text: 'a' }],
          },
        ],
      },
    ]);
  });

  it.each([
    {
      markdown: 'hey\n\n[spoiler]: Bob\n\nhe dies[/spoiler]',
      nodes: [
        { kind: 'paragraph', children: [{ kind: 'text', text: 'hey' }] },
        ...[': Bob', 'he dies'].map((text) => ({
          kind: 'paragraph',
          children: [
            { kind: 'spoiler', passage: 0, children: [{ kind: 'text', text }] },
          ],
        })),
      ],
    },
    {
      markdown: '[spoiler]a\n\nb\n\n[/spoiler]: foo',
      nodes: [
        ...['a', 'b'].map((text) => ({
          kind: 'paragraph',
          children: [
            { kind: 'spoiler', passage: 0, children: [{ kind: 'text', text }] },
          ],
        })),
        { kind: 'paragraph', children: [{ kind: 'text', text: ': foo' }] },
      ],
    },
    {
      markdown: '[Edit]: [spoiler]a\n\nb[/spoiler]',
      nodes: [
        {
          kind: 'paragraph',
          children: [
            { kind: 'text', text: '[Edit]: ' },
            {
              kind: 'spoiler',
              passage: 0,
              children: [{ kind: 'text', text: 'a' }],
            },
          ],
        },
        {
          kind: 'paragraph',
          children: [
            {
              kind: 'spoiler',
              passage: 0,
              children: [{ kind: 'text', text: 'b' }],
            },
          ],
        },
      ],
    },
    {
      markdown: '[Spoiler]: https://a.b\n\n[he][spoiler]dies[/spoiler]',
      nodes: [[text(': '), ADDRESS_LINK], [text('[he]'), text('dies')]].map(
        (children) => ({
          kind: 'paragraph',
          children: [{ kind: 'spoiler', passage: 0, children }],
        }),
      ),
    },
    {
      markdown: '[spoiler]a [b][/spoiler] c\n\n[/SPOILER]: https://a.b',
      nodes: [
        {
          kind: 'paragraph',
          children: [
            { kind: 'spoiler', passage: 0, children: [text('a [b]')] },
            text(' c'),
          ],
        },
        {
          kind: 'paragraph',
          children: [
            { kind: 'spoilerTag', text: '[/SPOILER]' },
            text(': '),
            ADDRESS_LINK,
          ],
        },
      ],
    },
  ])('should read no link definition that holds a tag in $markdown', ({
    markdown,
    nodes,
  }) => {
    expect(toMarkdownNodes(markdown)).toEqual(nodes);
  });

  it.each([
    '[spoiler]https://x.com/y[/spoiler]',
    '[spoiler]a\n\nhttps://x.com/y[/spoiler]',
    'https://x.com/y[spoiler]a[/spoiler]',
    '[spoiler]a www.x.com[/spoiler]',
    '[spoiler]a <https://x.com/y[/spoiler]>',
    '[spoiler]a [b](https://x.com/y[/spoiler])',
    '[spoiler]a [b](https://x.com/y "[/spoiler]")',
  ])('should end an address at the tag after it in %j', (markdown) => {
    const nodes = JSON.stringify(toMarkdownNodes(markdown));

    expect(nodes).toMatch(
      /"href":"(https:\/\/x\.com\/y|http:\/\/www\.x\.com)"/,
    );
    expect(nodes).not.toContain('spoiler]');
  });

  describe('for a backslash before a spoiler tag', () => {
    const spoiler = (value: string) => ({
      kind: 'spoiler',
      passage: 0,
      children: [text(value)],
    });

    it.each([
      {
        markdown: '[spoiler]he dies :\\[/spoiler] ok',
        children: [spoiler('he dies :\\'), text(' ok')],
      },
      {
        markdown: ':\\[spoiler]he dies[/spoiler]',
        children: [text(':\\'), spoiler('he dies')],
      },
      {
        markdown: 'a \\\\[spoiler]x[/spoiler]',
        children: [text('a '), text('\\'), spoiler('x')],
      },
    ])('should hide the words and print one backslash in $markdown', ({
      markdown,
      children,
    }) => {
      expect(toMarkdownNodes(markdown)).toEqual([
        { kind: 'paragraph', children },
      ]);
    });
  });

  it("should keep a task item's box on the item's line", () => {
    expect(toMarkdownNodes('- [ ] task')).toEqual([
      {
        kind: 'list',
        ordered: false,
        children: [
          {
            kind: 'listItem',
            children: [
              { kind: 'text', text: '[ ] ' },
              { kind: 'text', text: 'task' },
            ],
          },
        ],
      },
    ]);
  });

  describe('for a spoiler inside another token', () => {
    const textNode = { kind: 'text', text: 'x' };
    const spoilerNode = { kind: 'spoiler', passage: 0, children: [textNode] };

    it('should keep a spoiler inside a quote', () => {
      expect(toMarkdownNodes('> [spoiler]x[/spoiler]')).toEqual([
        {
          kind: 'quote',
          children: [{ kind: 'paragraph', children: [spoilerNode] }],
        },
      ]);
    });

    it('should put the reveal around a strikethrough that is all spoiler', () => {
      expect(toMarkdownNodes('~~[spoiler]x[/spoiler]~~')).toEqual([
        {
          kind: 'paragraph',
          children: [{
            kind: 'spoiler',
            passage: 0,
            children: [{ kind: 'strikethrough', children: [textNode] }],
          }],
        },
      ]);
    });

    it('should hide a link that is not to the web and holds a spoiler', () => {
      const link = '[[spoiler]x[/spoiler]](/rel)';

      expect(toMarkdownNodes(link)).toEqual([
        {
          kind: 'paragraph',
          children: [
            {
              kind: 'spoiler',
              passage: 0,
              children: [{ kind: 'text', text: link }],
            },
          ],
        },
      ]);
    });

    it.each([
      { markdown: '[[spoiler]x[/spoiler]](https://a.b)', text: textNode },
      {
        markdown: '[**[spoiler]x[/spoiler]**](https://a.b)',
        text: { kind: 'strong', children: [textNode] },
      },
    ])('should move the spoiler in $markdown outside the link', ({
      markdown,
      text,
    }) => {
      expect(toMarkdownNodes(markdown)).toEqual([
        {
          kind: 'paragraph',
          children: [
            {
              kind: 'spoiler',
              passage: 0,
              children: [{
                kind: 'link',
                href: 'https://a.b',
                children: [text],
              }],
            },
          ],
        },
      ]);
    });

    it('should hide a block given as text that holds a spoiler', () => {
      const table = '| a |\n|---|\n| [spoiler]x[/spoiler] |';

      expect(toMarkdownNodes(table)).toEqual([
        {
          kind: 'paragraph',
          children: [
            {
              kind: 'spoiler',
              passage: 0,
              children: [{ kind: 'text', text: table }],
            },
          ],
        },
      ]);
    });

    it.each(['`[spoiler]`', '`[/spoiler] [spoiler]`'])(
      'should keep inline text %s given as text with no spoiler pair plain',
      (code) => {
        expect(toMarkdownNodes(`Use ${code} tags`)).toEqual([
          {
            kind: 'paragraph',
            children: [
              { kind: 'text', text: 'Use ' },
              { kind: 'text', text: code },
              { kind: 'text', text: ' tags' },
            ],
          },
        ]);
      },
    );

    it('should hide inline text given as text that holds a spoiler', () => {
      expect(toMarkdownNodes('a `[spoiler]x[/spoiler]` b')).toEqual([
        {
          kind: 'paragraph',
          children: [
            { kind: 'text', text: 'a ' },
            {
              kind: 'spoiler',
              passage: 0,
              children: [{ kind: 'text', text: '`[spoiler]x[/spoiler]`' }],
            },
            { kind: 'text', text: ' b' },
          ],
        },
      ]);
    });
  });

  describe('for a mention', () => {
    const paragraphOf = (...children: ReadonlyArray<MarkdownNode>) => [
      { kind: 'paragraph', children },
    ];
    const mention = (value: string): MarkdownNode => ({
      kind: 'mention',
      text: value,
    });

    it.each([
      {
        place: 'at the start',
        markdown: '@sean-1_a agreed',
        nodes: [mention('@sean-1_a'), text(' agreed')],
      },
      {
        place: 'after a space',
        markdown: 'I agree, @sean.',
        nodes: [text('I agree, '), mention('@sean'), text('.')],
      },
      {
        place: 'after punctuation',
        markdown: '(@sean)',
        nodes: [text('('), mention('@sean'), text(')')],
      },
      {
        place: 'after another',
        markdown: '@sean @ana',
        nodes: [mention('@sean'), text(' '), mention('@ana')],
      },
    ])('should set a mention $place apart', ({ markdown, nodes }) => {
      expect(toMarkdownNodes(markdown)).toEqual(paragraphOf(...nodes));
    });

    it('should set a mention inside other markdown apart', () => {
      expect(toMarkdownNodes('**@sean**')).toEqual(
        paragraphOf({ kind: 'strong', children: [mention('@sean')] }),
      );
    });

    it.each([
      { before: 'a letter', markdown: 'sean@home' },
      { before: 'an accented letter', markdown: 'é@home' },
      { before: 'a digit', markdown: '7@home' },
      { before: 'an underscore', markdown: 'a_@home' },
      { before: 'no name', markdown: 'seen @ home' },
    ])('should leave an @ as text with $before', ({ markdown }) => {
      expect(toMarkdownNodes(markdown)).toEqual(paragraphOf(text(markdown)));
    });

    it('should leave a mention in text given as written as it is', () => {
      expect(toMarkdownNodes('`@sean`')).toEqual(paragraphOf(text('`@sean`')));
    });
  });

  describe('for a written no-break space', () => {
    it('should keep a paragraph that holds it alone as an empty line', () => {
      expect(toMarkdownNodes('one\n\n&nbsp;\n\ntwo')).toEqual([
        { kind: 'paragraph', children: [{ kind: 'text', text: 'one' }] },
        { kind: 'paragraph', children: [{ kind: 'text', text: '\u00A0' }] },
        { kind: 'paragraph', children: [{ kind: 'text', text: 'two' }] },
      ]);
    });

    it('should turn each one in a line into a space', () => {
      expect(toMarkdownNodes('a&nbsp;b&nbsp;c')).toEqual([
        {
          kind: 'paragraph',
          children: [{ kind: 'text', text: 'a\u00A0b\u00A0c' }],
        },
      ]);
    });
  });
});
