<script lang="ts">
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import MediaListRow from '$lib/features/lists/components/MediaListRow.svelte';
  import { toListHref } from '$lib/features/lists/toListHref.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

  const { status }: {
    status: SectionStatus<ReadonlyArray<MediaListSummary>>;
  } = $props();
</script>

<div class="trakt-lists-block">
  <SectionState
    header={{ title: m.page_title_lists() }}
    {status}
    emptyText={m.text_lists_block_empty()}
  >
    {#snippet children(lists)}
      <div class="lists-block-rows">
        {#each lists as list (list.key)}
          <MediaListRow {list} href={toListHref(list)} variant="summary" />
        {/each}
      </div>
    {/snippet}
  </SectionState>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-lists-block {
    @include for-mobile {
      .lists-block-rows {
        margin-inline: var(--gutter-half-negative);
        margin-block-end: var(--gutter-half-negative);
      }
    }
  }
</style>
