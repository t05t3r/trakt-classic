import { describe, expect, it } from 'vitest';
import type { ToolbarState } from './ToolbarState.ts';
import { wrapSelection } from './wrapSelection.ts';

// Each text marks its selection with ‹ and ›.
function wrap(tool: keyof ToolbarState, marked: string): string {
  const start = marked.indexOf('‹');
  const end = marked.indexOf('›') - 1;
  const text = marked.replace(/[‹›]/g, '');
  const { from, to, insert, ...selected } = wrapSelection({
    tool,
    text,
    start,
    end,
  });
  const wrapped = text.slice(0, from) + insert + text.slice(to);

  return `${wrapped.slice(0, selected.start)}‹${
    wrapped.slice(selected.start, selected.end)
  }›${wrapped.slice(selected.end)}`;
}

describe('util: wrapSelection', () => {
  it.each(
    [
      ['bold', 'so **‹good›** now'],
      ['italic', 'so *‹good›* now'],
      ['strike', 'so ~~‹good›~~ now'],
      ['spoiler', 'so [spoiler]‹good›[/spoiler] now'],
      ['bulletList', '- so ‹good› now'],
      ['blockquote', '> so ‹good› now'],
    ] as const,
  )('should write %s around the selected words', (tool, wrapped) => {
    expect(wrap(tool, 'so ‹good› now')).toBe(wrapped);
  });

  it('should put the marks around the caret when nothing is selected', () => {
    expect(wrap('bold', 'so ‹› now')).toBe('so **‹›** now');
    expect(wrap('blockquote', 'so‹›')).toBe('> so‹›');
    expect(wrap('bulletList', 'one\n‹›')).toBe('one\n- ‹›');
  });

  it('should leave the space around the words outside the marks', () => {
    expect(wrap('bold', 'so‹ good ›now')).toBe('so **‹good›** now');
  });

  it('should mark each line with words apart', () => {
    expect(wrap('spoiler', 'a ‹b\n\nc› d')).toBe(
      'a ‹[spoiler]b[/spoiler]\n\n[spoiler]c[/spoiler]› d',
    );
    expect(wrap('bulletList', 'x\no‹ne\n\ntw›o\ny')).toBe(
      'x\n- o‹ne\n\n- tw›o\ny',
    );
  });

  it.each([
    ['‹- one\n- two›', '- ‹**one**\n- **two**›'],
    [
      '- o‹ne\n\n* two\n  12. th›ree',
      '- o‹**ne**\n\n* **two**\n  12. **th**›ree',
    ],
    ['‹> so\n>good\n> - x›', '> ‹**so**\n>**good**\n> - **x**›'],
    ['x\n‹- one›', 'x\n- **‹one›**'],
    ['‹\n- one›', '\n- **‹one›**'],
    ['‹- one\n- \n›- two', '- ‹**one**\n-› \n- two'],
    ['‹›- one', '- **‹›**one'],
    ['- ‹›', '- **‹›**'],
  ])(
    'should leave the markers of a list or a quote in %j outside the marks',
    (marked, wrapped) => {
      expect(wrap('bold', marked)).toBe(wrapped);
    },
  );

  it.each([
    ['a ‹- b›', 'a **‹- b›**'],
    ['‹-b\n2.c›', '‹**-b**\n**2.c**›'],
    ['‹*a*›', '**‹*a*›**'],
  ])('should wrap what only looks like a marker in %j', (marked, wrapped) => {
    expect(wrap('bold', marked)).toBe(wrapped);
  });

  it('should wrap words that are wrapped already once more', () => {
    expect(wrap('italic', wrap('bold', '‹good›'))).toBe('***‹good›***');
  });
});
