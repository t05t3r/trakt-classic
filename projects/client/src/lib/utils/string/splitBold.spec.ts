import { describe, expect, it } from 'vitest';
import { splitBold } from './splitBold.ts';

describe('util: splitBold', () => {
  it('should split out one bold segment', () => {
    expect(splitBold('If you like <b>FROM</b>, check out...')).toEqual([
      { text: 'If you like ', bold: false },
      { text: 'FROM', bold: true },
      { text: ', check out...', bold: false },
    ]);
  });

  it('should split out each of several bold segments', () => {
    expect(splitBold('<b>Silo</b> and <b>Dark</b>')).toEqual([
      { text: 'Silo', bold: true },
      { text: ' and ', bold: false },
      { text: 'Dark', bold: true },
    ]);
  });

  it('should keep a message with no bold segment as one plain segment', () => {
    expect(splitBold('Nothing bold here')).toEqual([
      { text: 'Nothing bold here', bold: false },
    ]);
  });

  it('should split an empty message into no segment', () => {
    expect(splitBold('')).toEqual([]);
  });
});
