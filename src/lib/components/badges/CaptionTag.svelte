<script lang="ts">
  import type { Snippet } from 'svelte';

  const {
    color = 'accent',
    children,
  }: {
    color?: 'accent' | 'list' | 'generic' | 'favorite' | 'me' | 'light';
    children: Snippet;
  } = $props();
</script>

<span class="trakt-caption-tag" data-color={color}>{@render children()}</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-caption-tag {
    @include caption-tag-box;

    &[data-color='accent'] {
      background-color: var(--color-accent);
    }

    &[data-color='list'] {
      background-color: var(--color-action-list);
    }

    &[data-color='generic'] {
      background-color: var(--color-tag-generic);
    }

    &[data-color='favorite'] {
      background-color: var(--color-action-favorite);
    }

    &[data-color='me'] {
      background-color: var(--color-tag-me);
    }

    &[data-color='light'] {
      background-color: var(--color-tag-light);
      color: var(--color-tag-light-text);
    }
  }
</style>
