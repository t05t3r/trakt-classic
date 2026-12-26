<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { useTitle } from '$lib/features/summary/stores/useTitle.ts';
  import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import TitleComments from './_internal/TitleComments.svelte';
  import TitleSubPage from './_internal/TitleSubPage.svelte';

  const { address }: { address: TitleAddress } = $props();

  // The total is read once it is needed, so a title with comments sends no stats request.
  const { title, commentsStatus, progressStatus } = useTitle({
    address$: fromRune(() => address),
  });
</script>

{#if $title}
  <TitleSubPage title={$title} current={m.text_comments_title()}>
    {#snippet children(frame)}
      <TitleComments
        {...frame}
        address={$title.address}
        total={$commentsStatus}
        progress={$progressStatus}
      />
    {/snippet}
  </TitleSubPage>
{/if}
