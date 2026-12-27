import type { TriggerSnippet } from '$lib/components/menus/TriggerSnippet.ts';
import type { ReactionType } from '$lib/requests/models/ReactionType.ts';
import type { Snippet } from 'svelte';
import type { CommentReactionsProps } from './CommentReactionsProps.ts';

export type ReactionPanelProps = Pick<CommentReactionsProps, 'row'> & {
  // The small title, which names the panel too.
  title: string;
  heading: string;
  // The line at its foot.
  hint: string;
  trigger: TriggerSnippet;
  // What the panel starts with, where that is not its trigger.
  anchor?: HTMLElement;
  // Runs once the panel has closed on a pick.
  onpick: (kind: ReactionType) => void;
  // Its content, given the pick each of its buttons makes.
  children: Snippet<[(kind: ReactionType) => void]>;
};
