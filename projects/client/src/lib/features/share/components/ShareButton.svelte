<script lang="ts">
  import type { Pathname } from '$app/types';
  import IconButton from '$lib/components/buttons/IconButton.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconShare2 from '@tabler/icons-svelte/icons/share-2';
  import { shareLink } from '../shareLink.ts';

  // A label names what it shares, where the page has several.
  const { href, label = m.button_label_share() }: {
    href: Pathname;
    label?: string;
  } = $props();
</script>

<IconButton
  {label}
  tooltip={m.button_label_share()}
  icon={IconShare2}
  glyphColor="count"
  onclick={() => shareLink(href)}
/>
