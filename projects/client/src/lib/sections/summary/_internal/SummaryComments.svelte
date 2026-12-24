<script lang="ts">
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import CommentsBlock from '$lib/features/comments/components/CommentsBlock.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toTargetKey } from '$lib/features/media-actions/toTargetKey.ts';
  import type { SummaryCommentsProps } from './SummaryCommentsProps.ts';

  const { status, target, media, progress }: SummaryCommentsProps = $props();
</script>

<div class="trakt-summary-comments">
  <SectionState
    header={{ title: m.text_comments_title() }}
    {status}
    emptyText={m.text_comments_empty()}
  >
    <!-- Keyed, since the block reads its Target once and the page stays mounted across Targets. -->
    {#key toTargetKey(media.type, media.id)}
      <CommentsBlock {target} {media} {progress} />
    {/key}
  </SectionState>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // On phones Classic holds the next section 20px further off, whatever this one shows.
  .trakt-summary-comments {
    // That padding would keep the box's end margin from merging with the next heading's.
    --section-state-margin-end: var(--ni-0);

    @include for-mobile {
      padding-block-end: var(--ni-20);
    }
  }
</style>
