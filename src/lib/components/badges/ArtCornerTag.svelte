<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<span class="trakt-art-corner-tag">{@render children()}</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-art-corner-tag {
    // The inset alone sets the gap below the tag.
    --caption-tag-margin-block-end: var(--ni-0);

    @include art-caption-place;

    z-index: var(--layer-base);
    line-height: var(--line-height-heading);
  }
</style>
