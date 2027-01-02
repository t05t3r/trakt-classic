<script lang="ts">
  import PendingSpinner from '#lib/components/feedback/PendingSpinner.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { toHumanNumber } from '#lib/utils/formatting/number/toHumanNumber.ts';
  import type { CountButtonProps } from './_internal/CountButtonProps.ts';
  import { toToggleProps } from './toToggleProps.ts';

  const { glyph, count, unit, label, href, toggle, hasWord = false }: CountButtonProps = $props();

  const known = $derived.by(() => {
    if (typeof count !== 'number') return undefined;

    const { figure: fullFigure, word, count: full } = countText.parts({ count, unit });
    const figure = toHumanNumber(count);
    return { figure, word, full, isShortened: figure !== fullFigure };
  });

  // Only a shortened figure leaves the tooltip more to say than the button's own text.
  const toHint = () =>
    toggle
      ? { content: toggle.hint, detail: known?.full }
      : { content: known?.full ?? label, isOwnText: !known?.isShortened };
</script>

{#snippet content()}
  <span class="count-button-glyph" aria-hidden="true">
    {#if toggle?.busy}<PendingSpinner />{:else}{@render glyph()}{/if}
  </span>
  {#if known}
    <span class="count-button-figure">{known.figure}</span>
    <span class="count-button-word">{known.word}</span>
  {:else}
    {#if count === null}
      <span class="count-button-figure" aria-hidden="true">
        {m.text_dashboard_stats_unavailable()}
      </span>
    {/if}
    <span class="count-button-label">{label}</span>
  {/if}
{/snippet}

{#if toggle}
  <button
    class={['trakt-count-button', { 'has-word': hasWord }]}
    {...toToggleProps(toggle)}
    {@attach hint(toHint)}
  >
    {@render content()}
  </button>
{:else if href}
  <a class={['trakt-count-button', { 'has-word': hasWord }]} {href} {@attach hint(toHint)}>
    {@render content()}
  </a>
{:else}
  <span class={['trakt-count-button', { 'has-word': hasWord }]} {@attach hint(toHint)}>
    {@render content()}
  </span>
{/if}

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // The room two boxes with their words and a row's two icons take on one line.
  $words-room: 20rem;

  .trakt-count-button {
    @include control-box;
    @include control-fade;
    @include heavy-heading-font;
    @include leading-glyph('.count-button-glyph');

    position: relative;
    display: inline-flex;
    align-items: center;
    color: var(--color-text-primary);
    font-size: var(--font-size-button);
    line-height: var(--line-height-text);
    text-decoration: none;
    cursor: default;

    &:is(a, button) {
      cursor: pointer;

      @include for-mouse {
        &:hover {
          @include control-box-raised;
        }
      }
    }

    .count-button-glyph {
      color: var(--color-count);
    }

    .count-button-word {
      margin-inline-start: var(--ni-4);
      color: var(--color-text-tertiary);
      font-weight: var(--font-weight-body);
      text-transform: lowercase;
    }

    .count-button-label,
    &:not(.has-word) .count-button-word {
      @include visually-hidden;
    }

    @container (width < #{$words-room}) {
      .count-button-word {
        @include visually-hidden;
      }
    }

    // A toggle that is on, such as the viewer's like.
    @include own-reaction;

    &[aria-pressed='true'] {
      .count-button-glyph,
      .count-button-word {
        color: inherit;
      }

      @include for-mouse {
        &:hover {
          border-color: var(--color-reaction-own-text);
        }
      }
    }
  }
</style>
