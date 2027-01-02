<script lang="ts">
  import IconButton from '#lib/components/buttons/IconButton.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconShare2 from '@tabler/icons-svelte/icons/share-2';
  import { shareLink } from '../shareLink.ts';
  import type { ShareButtonProps } from './_internal/ShareButtonProps.ts';

  const { href, label = m.button_label_share(), blocked }: ShareButtonProps =
    $props();
</script>

<IconButton
  {label}
  tooltip={m.button_label_share()}
  icon={IconShare2}
  glyphColor="count"
  {blocked}
  onclick={() => shareLink(href)}
/>
