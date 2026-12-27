import type { ToolbarState } from './ToolbarState.ts';

type SelectedText = {
  text: string;
  start: number;
  end: number;
};

// What to write over which part of the text, and what is selected after.
type SourceEdit = {
  from: number;
  to: number;
  insert: string;
  start: number;
  end: number;
};

type Marks = { open: string; close: string };

const MARKS = {
  bold: { open: '**', close: '**' },
  italic: { open: '*', close: '*' },
  strike: { open: '~~', close: '~~' },
  spoiler: { open: '[spoiler]', close: '[/spoiler]' },
};

const LINE_MARKERS = { bulletList: '- ', blockquote: '> ' };

// What opens a line of a list or a quote, with the space around it.
const LINE_START = /^[^\S\n]*(?:(?:>|(?:[-*+]|\d+[.)])(?=\s|$))[^\S\n]*)+/;

const lineStartOf = (line: string) => LINE_START.exec(line)?.at(0) ?? '';

const lineIndexAt = (text: string, index: number) =>
  text.slice(0, index).lastIndexOf('\n') + 1;

// Marks beside a space, before a line's marker or across a line's end would print as text.
function wrapWords(
  { text, start, end }: SelectedText,
  { open, close }: Marks,
): SourceEdit {
  const [, space = '', words = ''] =
    /^(\s*)(.*?)\s*$/s.exec(text.slice(start, end)) ?? [];
  const wordsAt = start + space.length;
  const lineAt = lineIndexAt(text, wordsAt);
  const from = Math.max(
    wordsAt,
    lineAt + lineStartOf(text.slice(lineAt)).length,
  );
  const to = Math.max(wordsAt + words.length, from);
  const [first = '', ...others] = text.slice(from, to).split('\n');

  if (others.length === 0) {
    const wordsStart = from + open.length;
    return {
      from,
      to,
      insert: open + first + close,
      start: wordsStart,
      end: wordsStart + first.length,
    };
  }

  const wrap = (line: string) =>
    line.replace(/\S(?:.*\S)?/, (shown) => open + shown + close);
  const insert = [
    wrap(first),
    ...others.map((line) => {
      const marker = lineStartOf(line);
      return marker + wrap(line.slice(marker.length));
    }),
  ].join('\n');
  return { from, to, insert, start: from, end: from + insert.length };
}

function markLines(
  { text, start, end }: SelectedText,
  marker: string,
): SourceEdit {
  const from = lineIndexAt(text, start);
  const lines = text.slice(from, end).split('\n');
  const isBlank = lines.every((line) => line.trim() === '');
  const [first = '', ...others] = lines.map((line) =>
    isBlank || line.trim() ? marker + line : line
  );
  const insert = [first, ...others].join('\n');

  return {
    from,
    to: end,
    insert,
    start: start + first.length - (lines.at(0)?.length ?? 0),
    end: from + insert.length,
  };
}

/** The edit that puts a tool's Markdown around the selected words, or the caret, which stay selected. */
export function wrapSelection(
  { tool, ...selected }: SelectedText & { tool: keyof ToolbarState },
): SourceEdit {
  if (tool === 'bulletList' || tool === 'blockquote') {
    return markLines(selected, LINE_MARKERS[tool]);
  }

  return wrapWords(selected, MARKS[tool]);
}
