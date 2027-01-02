import type { Snippet } from 'svelte';

export type Hint = Readonly<{
  // A snippet renders under the hint host, so it reads only the app's own contexts.
  content: string | Snippet;
  // A dimmer line, or lines joined by a line break, under the content.
  detail?: string;
  side?: 'top' | 'bottom';
  // For a tooltip over another hover target or a link, whose pointer it must not take.
  isPassThrough?: boolean;
  // For a blocked control, whose press does nothing: its reason stays up, and a tap opens it.
  keepOpenOnPress?: boolean;
  // For an element around a link, its first stop: the link's focus alone opens the tooltip, which describes it.
  opensOnFocusWithin?: boolean;
  // For a tooltip that repeats the element's own text: it describes nothing, or the text would be read twice.
  isOwnText?: boolean;
}>;
