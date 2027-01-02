<script lang="ts">
  import type { TagProps } from './_internal/TagProps.ts';

  const { color, icon: Glyph, children }: TagProps = $props();
</script>

<span class="trakt-tag" data-color={color}>
  <Glyph class="tag-glyph" aria-hidden="true" />
  {@render children()}
</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-tag {
    @include outlined-label-box;

    padding-inline: var(--ni-6) var(--ni-7);
    border-color: var(--color-control-border);
    // Hooks a pair sets to square the side where its tags meet.
    border-start-start-radius: var(--tag-start-radius, var(--border-radius-s));
    border-start-end-radius: var(--tag-end-radius, var(--border-radius-s));
    border-end-start-radius: var(--tag-start-radius, var(--border-radius-s));
    border-end-end-radius: var(--tag-end-radius, var(--border-radius-s));
    background: var(--color-control-fill);
    color: var(--color-text-tertiary);

    :global(.tag-glyph) {
      flex: none;
      width: var(--icon-size-strip-heart);
      height: var(--icon-size-strip-heart);
      stroke-width: var(--icon-stroke-strip);
    }

    &[data-color='watched'] {
      border-color: var(--color-mark-watched-border);
      background: var(--color-mark-watched-fill);
      color: var(--color-link);
    }

    &[data-color='completed'] {
      border-color: var(--color-action-watch);
      background: var(--color-action-watch);
      color: var(--color-text-primary);
    }

    &[data-color='rating'] {
      border-color: var(--color-rating-7);
      background: var(--color-mark-rating-fill);
      color: var(--color-mark-rating-text);
    }

    &[data-color='spoilers'] {
      border-color: var(--color-mark-spoiler-border);
      background: var(--color-mark-spoiler-fill);
      color: var(--color-mark-spoiler-text);
    }

    &[data-color='op'] {
      border-color: var(--color-mark-op-fill);
      background: var(--color-mark-op-fill);
      color: var(--color-text-primary);
    }
  }
</style>
