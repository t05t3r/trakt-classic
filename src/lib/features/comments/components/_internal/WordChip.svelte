<script lang="ts">
  import MessageWithBold from '#lib/components/text/MessageWithBold.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import IconCircleCheckFilled from '@tabler/icons-svelte/icons/circle-check-filled';
  import { COMMENT_MIN_WORDS } from '#lib/features/media-actions/COMMENT_MIN_WORDS.ts';

  const { count }: { count: number } = $props();

  const isEnough = $derived(count >= COMMENT_MIN_WORDS);
</script>

<span class={['trakt-word-chip', { 'is-enough': isEnough }]}>
  {#if isEnough}
    <IconCircleCheckFilled class="word-chip-glyph" aria-hidden="true" />
  {:else}
    <svg class="word-chip-glyph word-chip-ring" viewBox="0 0 22 22" aria-hidden="true">
      <circle class="ring-track" cx="11" cy="11" r="9.5" />
      <circle
        class="ring-arc"
        cx="11"
        cy="11"
        r="9.5"
        pathLength={COMMENT_MIN_WORDS}
        stroke-dasharray="{count} {COMMENT_MIN_WORDS}"
      />
    </svg>
  {/if}
  <span class="word-chip-text">
    <MessageWithBold
      message={
        isEnough
          ? m.text_comment_words_enough({ count: toGroupedNumber(count) })
          : m.text_comment_words_short({
              count: `${count}`,
              minimum: `${COMMENT_MIN_WORDS}`,
            })
      }
    />
  </span>
</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-word-chip {
    @include control-font;

    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: var(--ni-8);
    height: var(--control-height);
    padding-inline: var(--ni-6) var(--ni-12);
    border: var(--ni-1) solid var(--color-words-border);
    border-radius: var(--border-radius-l);
    background: var(--color-words-fill);
    color: var(--color-text-help);
    white-space: nowrap;

    .word-chip-text :global(b) {
      @include heavy-heading-font;

      color: var(--color-text-primary);
    }

    &.is-enough {
      border-color: var(--color-words-enough-border);
      background: var(--color-words-enough-fill);

      &,
      .word-chip-text :global(b) {
        color: var(--color-success);
      }
    }

    :global(.word-chip-glyph) {
      flex-shrink: 0;
      width: var(--ni-22);
      height: var(--ni-22);
    }

    .word-chip-ring {
      fill: none;
      stroke-width: var(--ni-3);
      // The arc starts at the top.
      transform: rotate(-90deg);
    }

    .ring-track {
      stroke: var(--color-control-border);
    }

    .ring-arc {
      stroke: var(--color-success);
    }
  }
</style>
