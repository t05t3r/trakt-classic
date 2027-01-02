<script lang="ts">
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import { useUser } from '$lib/features/auth/stores/useUser.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { isOwnList } from '$lib/features/lists/isOwnList.ts';

  // The owner's slug.
  const { owner }: { owner: string | Nil } = $props();

  const { settings } = useUser();
</script>

{#if isOwnList(owner, $settings?.slug)}
  <CaptionTag color="me">{m.text_lists_tag_me()}</CaptionTag>
{/if}
