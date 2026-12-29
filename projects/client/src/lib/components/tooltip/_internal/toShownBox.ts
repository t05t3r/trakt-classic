type ToShownBoxParams = {
  box: DOMRect;
  // The boxes of what clips it.
  clips: ReadonlyArray<DOMRect>;
};

// The part of the box that shows, cut across alone; the whole box once none does.
export function toShownBox({ box, clips }: ToShownBoxParams): DOMRect {
  const left = Math.max(box.left, ...clips.map((clip) => clip.left));
  const right = Math.min(box.right, ...clips.map((clip) => clip.right));
  if (right <= left) return box;

  return new DOMRect(left, box.top, right - left, box.height);
}
