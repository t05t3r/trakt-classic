<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<span class="trakt-art-corner-tag">{@render children()}</span>

<style lang="scss">
  // The hooks reach a child only through caption-tag-box, so this clips only a caption tag.
  .trakt-art-corner-tag {
    // The inset alone sets the gap below the tag.
    --caption-tag-margin-block-end: var(--ni-0);
    --caption-tag-max-inline-size: 100%;
    --caption-tag-overflow: hidden;
    // A clipped inline-block's baseline is its bottom edge, which would lift it.
    --caption-tag-vertical-align: bottom;

    position: absolute;
    inset-block-end: var(--art-caption-inset-block);
    inset-inline-start: var(--art-caption-inset-inline);
    z-index: var(--layer-base);
    // The same gutter at the tag's end as at its start.
    max-inline-size: calc(
      100% - var(--art-caption-inset-inline) - var(--art-caption-inset-inline)
    );
    line-height: var(--line-height-heading);
    white-space: nowrap;
  }
</style>
