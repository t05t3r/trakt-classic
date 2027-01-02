<script lang="ts" generics="T">
  import * as m from '#lib/features/i18n/messages.ts';
  import IconList from '@tabler/icons-svelte/icons/list';
  import type { PosterStackProps } from './PosterStackProps.ts';

  const MAX_POSTERS = 5;

  const { items, key, poster, count }: PosterStackProps<T> = $props();

  const shown = $derived(items.slice(0, MAX_POSTERS));
  const slotCount = $derived(
    count === undefined ? 0 : MAX_POSTERS - shown.length,
  );
</script>

<div class="trakt-poster-stack">
  {#if count === 0}
    <div class="poster-stack-empty">
      <div class="poster-stack-empty-label">
        <IconList class="poster-stack-empty-glyph" aria-hidden="true" />
        <span>{m.text_lists_no_items()}</span>
      </div>
    </div>
  {:else}
    {#each shown as entry, index (key(entry))}
      <div class={['poster-stack-item', { 'is-front': index === 0 }]}>
        <div class="poster-stack-poster">
          {@render poster(entry)}
        </div>
      </div>
    {/each}
    {#each { length: slotCount }, slot (slot)}
      <div class="poster-stack-slot"></div>
    {/each}
  {/if}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-poster-stack {
    display: flex;
    width: var(--poster-stack-width);
    height: var(--poster-stack-height);
    overflow: hidden;

    .poster-stack-item,
    .poster-stack-slot {
      flex: none;
      width: var(--poster-stack-sliver-width);
      height: var(--poster-stack-height);
    }

    .poster-stack-item {
      position: relative;
      overflow: hidden;
      box-shadow: var(--shadow-poster-fan);
    }

    .poster-stack-item.is-front {
      width: var(--poster-stack-poster-width);
    }

    .poster-stack-slot,
    .poster-stack-empty {
      background: repeating-linear-gradient(
        var(--poster-stack-stripe-angle),
        var(--color-poster-stack-stripe) var(--ni-0) var(--ni-10),
        var(--color-poster-stack-slot) var(--ni-10) var(--ni-20)
      );
    }

    .poster-stack-poster {
      position: absolute;
      inset-block-start: var(--ni-0);
      inset-inline-start: var(--ni-0);
      width: var(--poster-stack-poster-width);
      aspect-ratio: var(--aspect-poster);
    }

    .poster-stack-empty {
      display: grid;
      flex: 1;
      place-items: center;
    }

    .poster-stack-empty-label {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      align-items: center;
      grid-area: 1 / 1;
      // A hook a link around the stack sets, so the label follows its colour.
      color: var(--poster-stack-label-color, var(--color-text-secondary));
      font-size: var(--font-size-text);
      line-height: var(--line-height-text);

      :global(.poster-stack-empty-glyph) {
        @include control-glyph(var(--icon-size-control));
      }
    }

    // Hovering a slot leaves the stack still.
    @include for-mouse {
      &:has(.poster-stack-item:hover) .poster-stack-item {
        width: var(--poster-stack-sliver-width);
      }

      &:has(.poster-stack-item:hover) .poster-stack-item:hover {
        width: var(--poster-stack-poster-width);
      }
    }

    // Phones set the posters side by side, with no fan, hover included.
    @include for-mobile {
      width: 100%;
      height: auto;

      .poster-stack-item,
      .poster-stack-slot,
      .poster-stack-item.is-front,
      &:has(.poster-stack-item:hover) .poster-stack-item,
      &:has(.poster-stack-item:hover) .poster-stack-item:hover {
        width: var(--poster-stack-poster-width-mobile);
        height: auto;
      }

      .poster-stack-slot {
        aspect-ratio: var(--aspect-poster);
      }

      .poster-stack-poster {
        position: relative;
        width: 100%;
      }

      // A poster-sized strut gives the box the height five posters take.
      .poster-stack-empty::before {
        content: '';
        grid-area: 1 / 1;
        width: var(--poster-stack-poster-width-mobile);
        aspect-ratio: var(--aspect-poster);
      }
    }
  }
</style>
