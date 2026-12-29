import { VIEWPORT_GAP } from '../VIEWPORT_GAP.ts';

const END_INSET = 5;

type CollisionPaddingProps = {
  dir: 'ltr' | 'rtl';
  align: 'start' | 'end' | undefined;
  isEndInset: boolean;
};

// The end inset is a margin inside the box bits-ui places, so it is part of the gap already.
export function toCollisionPadding(
  { dir, align, isEndInset }: CollisionPaddingProps,
): { left: number; right: number } {
  const endPadding = isEndInset && align === 'end'
    ? VIEWPORT_GAP - END_INSET
    : VIEWPORT_GAP;

  return dir === 'rtl'
    ? { left: endPadding, right: VIEWPORT_GAP }
    : { left: VIEWPORT_GAP, right: endPadding };
}
