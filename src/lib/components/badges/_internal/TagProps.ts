import type { Icon } from '@tabler/icons-svelte';
import type { Snippet } from 'svelte';

export type TagProps = {
  color: 'watched' | 'completed' | 'rating' | 'spoilers' | 'op' | 'neutral';
  icon: Icon;
  children: Snippet;
};
