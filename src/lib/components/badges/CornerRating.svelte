<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';

  const {
    rating,
    label,
    size,
  }: { rating: number | Nil; label: string; size?: 'sm' } = $props();
</script>

{#if rating != null}
  <div
    class="trakt-corner-rating"
    data-rating={rating}
    data-size={size}
    role="img"
    aria-label={label}
    {@attach hint(() => ({ content: label }))}
  >
    <span class="corner-rating-text tag" aria-hidden="true">{rating}</span>
  </div>
{/if}

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-corner-rating {
    position: absolute;
    inset-block-start: var(--ni-0);
    inset-inline-end: var(--ni-0);
    z-index: var(--layer-raised);
    width: var(--ni-0);
    height: var(--ni-0);
    border-style: solid;
    border-color: transparent;
    border-width: var(--ni-0);
    border-inline-end-width: var(--corner-rating-size);
    border-block-end-width: var(--corner-rating-size);

    @for $rating from 1 through 10 {
      &[data-rating='#{$rating}'] {
        border-inline-end-color: var(--color-rating-#{$rating});
      }
    }

    .corner-rating-text {
      @include heavy-heading-font;

      position: absolute;
      inset-block-start: var(--ni-0);
      inset-inline-end: var(--ni-neg-22);
      width: var(--ni-15);
      height: var(--corner-rating-size);
      color: var(--color-text-primary);
      line-height: var(--line-height-tag);
      text-align: center;
      transform: rotate(calc(var(--rtl-sign) * 45deg));
    }

    &[data-size='sm'] {
      border-inline-end-width: var(--corner-rating-size-sm);
      border-block-end-width: var(--corner-rating-size-sm);

      .corner-rating-text {
        inset-inline-end: var(--ni-neg-17);
        font-size: var(--font-size-label);
        line-height: var(--line-height-corner-rating-sm);
      }
    }
  }
</style>
