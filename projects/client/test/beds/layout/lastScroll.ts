import type { stubRowLayout } from '$test/beds/layout/stubRowLayout.ts';

type LastScrollParams = {
  scrollTo: ReturnType<typeof stubRowLayout>;
  item: HTMLElement;
  itemWidth: number;
  viewWidth: number;
};

// Whether the last scroll moved the item's own row, and left the item whole in view.
export function lastScroll(
  { scrollTo, item, itemWidth, viewWidth }: LastScrollParams,
) {
  const left: number = scrollTo.mock.calls.at(-1)?.at(0)?.left ?? 0;
  const itemLeft = item.offsetLeft;

  return {
    scrolledParent: scrollTo.mock.contexts.at(-1) === item.parentElement,
    inView: left <= itemLeft && itemLeft + itemWidth <= left + viewWidth,
  };
}
