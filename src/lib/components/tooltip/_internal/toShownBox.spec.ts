import { describe, expect, it } from 'vitest';
import { toShownBox } from './toShownBox.ts';

const BOX = new DOMRect(100, 20, 50, 80);

const across = (left: number, right: number) =>
  new DOMRect(left, 0, right - left, 10);

describe('util: toShownBox', () => {
  it.each([
    { name: 'nothing clips it', clips: [], left: 100, width: 50 },
    {
      name: 'a clip holds it whole',
      clips: [across(0, 200)],
      left: 100,
      width: 50,
    },
    {
      name: 'a clip ends inside it',
      clips: [across(0, 112)],
      left: 100,
      width: 12,
    },
    {
      name: 'a clip starts inside it',
      clips: [across(130, 400)],
      left: 130,
      width: 20,
    },
    {
      name: 'two clips cut a side each',
      clips: [across(0, 140), across(110, 400)],
      left: 110,
      width: 30,
    },
    {
      name: 'the clips leave nothing of it',
      clips: [across(0, 100)],
      left: 100,
      width: 50,
    },
  ])(
    'should run from $left, $width wide, when $name',
    ({ clips, left, width }) => {
      expect(toShownBox({ box: BOX, clips }).toJSON())
        .toEqual(new DOMRect(left, 20, width, 80).toJSON());
    },
  );
});
