import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { holdAtTop } from '$lib/utils/scroll/holdAtTop.ts';

type HoldHashSectionParams = {
  sections: ReadonlyArray<Element>;
  hash: string;
};

function toId(hash: string) {
  try {
    return decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return '';
  }
}

function findSection({ sections, hash }: HoldHashSectionParams) {
  const id = toId(hash);
  if (id === '') return undefined;

  return sections.find((section) => section.id === id);
}

export function holdHashSection(params: HoldHashSectionParams): () => void {
  const section = findSection(params);
  if (!section) return NOOP_FN;

  return holdAtTop(() => section);
}
