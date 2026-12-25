import type { Snippet } from 'svelte';

export type ModalProps = {
  title: string;
  // Called on Escape, ×, an outside press or a navigation that closes a menu; the modal stays
  // open until its owner unmounts it, and calls this again on each of these until then.
  onClose: () => void;
  children: Snippet;
  footer?: Snippet;
};
