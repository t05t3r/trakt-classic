<script lang="ts">
  import { resolve } from '$app/paths';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { toHumanNumber } from '$lib/utils/formatting/number/toHumanNumber.ts';
  import type { CountButtonProps } from './_internal/CountButtonProps.ts';

  const { glyph, count, unit, label, href }: CountButtonProps = $props();

  const known = $derived.by(() => {
    if (typeof count !== 'number') return undefined;

    const { word, count: full } = countText.parts({ count, unit });
    return { figure: toHumanNumber(count), word, full };
  });

  const toHint = () => ({ content: known?.full ?? label });
</script>

{#snippet content()}
  <span class="count-button-glyph" aria-hidden="true">{@render glyph()}</span>
  {#if known}
    <span class="count-button-figure">{known.figure}</span>
  {:else if count === null}
    <span class="count-button-figure" aria-hidden="true">
      {m.text_dashboard_stats_unavailable()}
    </span>
  {/if}
{/snippet}

{#if href}
  <a
    class="trakt-count-button"
    href={resolve(href)}
    aria-label={known ? `${known.figure} ${known.word}` : label}
    {@attach hint(toHint)}
  >
    {@render content()}
  </a>
{:else}
  <span class="trakt-count-button" {@attach hint(toHint)}>
    {@render content()}
    <!-- Hidden text, since ARIA prohibits an `aria-label` on a span with no role. -->
    <span class="count-button-word">{known?.word ?? label}</span>
  </span>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-count-button {
    @include control-box;
    @include control-fade;
    @include heavy-heading-font;

    position: relative;
    display: inline-flex;
    align-items: center;
    // Keeps the glyph and the figure in place as the figure lands.
    justify-content: space-between;
    box-sizing: border-box;
    min-width: var(--stat-min-width);
    min-height: var(--toolbar-row-height);
    padding-inline: var(--ni-10) var(--dropdown-padding-inline);
    color: var(--color-text-primary);
    font-size: var(--font-size-button);
    line-height: var(--line-height-text);
    text-decoration: none;
    cursor: default;

    &:is(a) {
      cursor: pointer;

      @include for-mouse {
        &:hover {
          @include control-box-raised;
        }
      }
    }

    // The buttons of a row share its width alike.
    @include for-mobile {
      flex: 1 1 0;
      min-width: min-content;
      max-width: var(--stat-min-width);
      padding-inline: var(--ni-4);
    }

    .count-button-glyph {
      @include control-box-glyph;
    }

    .count-button-word {
      @include visually-hidden;
    }
  }
</style>
