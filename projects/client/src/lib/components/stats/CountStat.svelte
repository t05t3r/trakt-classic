<script lang="ts">
  import PendingSpinner from '$lib/components/feedback/PendingSpinner.svelte';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { CountStatProps } from './CountStatProps.ts';

  const {
    icon: Glyph,
    glyph,
    value,
    label,
    size,
    underCount,
    variant,
    labelShown = variant === 'row' ? 'always' : undefined,
    hint: ownHint,
    onToggle,
    pressed = false,
    busy = false,
    isInert = false,
  }: CountStatProps = $props();

  const handleToggle = () => {
    if (isInert) return;

    onToggle?.();
  };

  const tooltip = $derived(ownHint ?? (variant === 'row' ? undefined : label));
  const toHint = () =>
    tooltip === undefined ? undefined : { content: tooltip, detail: underCount };
</script>

{#snippet content()}
  {#if busy}
    <PendingSpinner />
  {:else if glyph}
    {@render glyph('count-stat-glyph')}
  {:else if Glyph}
    <Glyph class="count-stat-glyph" aria-hidden="true" />
  {/if}
  <span class="count-stat-value">
    {#if typeof value === 'string'}
      {value}
    {:else}
      {@render value()}
    {/if}
  </span>
  <span class="count-stat-label">{label}</span>
  <!-- The tooltip shows it; read here too, for a stat that takes no focus. -->
  {#if underCount}
    <span class="count-stat-under-count">{underCount}</span>
  {/if}
{/snippet}

{#if onToggle}
  <button
    type="button"
    class="trakt-count-stat"
    aria-pressed={pressed}
    aria-busy={busy}
    aria-disabled={isInert}
    onclick={handleToggle}
    data-size={size}
    data-label={labelShown}
    data-variant={variant}
    {@attach hint(toHint)}
  >
    {@render content()}
  </button>
{:else}
  <span
    class="trakt-count-stat"
    data-size={size}
    data-label={labelShown}
    data-variant={variant}
    {@attach hint(toHint)}
  >
    {@render content()}
  </span>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-count-stat {
    --count-stat-glyph-shown-size: var(
      --count-stat-glyph-size,
      var(--icon-size-count-stat)
    );
    --pending-spinner-size: var(--count-stat-glyph-shown-size);
    --pending-spinner-stroke: var(--icon-stroke-chrome);

    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--count-stat-gap, var(--ni-5));
    color: var(--color-count);
    font-family: var(--font-family-heading);
    font-size: var(--count-stat-font-size, var(--font-size-small));
    text-transform: uppercase;

    :global(.count-stat-glyph) {
      flex: none;
      width: var(--count-stat-glyph-shown-size);
      height: var(--count-stat-glyph-shown-size);
      stroke-width: var(--icon-stroke-chrome);
    }

    :global(.trakt-pending-spinner) {
      flex: none;
    }

    &[data-size='lg'] {
      --count-stat-glyph-shown-size: var(
        --count-stat-glyph-size,
        var(--icon-size-count-stat-lg)
      );
    }

    &:is(button) {
      padding: var(--ni-0);
      border: none;
      background: none;
      cursor: pointer;
      transition: color var(--transition-default);

      @include for-mouse {
        &:hover {
          color: var(--color-text-primary);
        }
      }

      // A phone's tap target, as tall as a list row's actions, that grows no line.
      @include for-mobile {
        &::before {
          content: '';
          position: absolute;
          inset-block-start: 50%;
          inset-inline: var(--ni-0);
          block-size: var(--quick-icons-height-sm);
          transform: translateY(-50%);
        }
      }
    }

    &:not([data-label]) .count-stat-label {
      @include visually-hidden;
    }

    .count-stat-under-count {
      @include visually-hidden;
    }

    &[data-variant='row'] {
      color: var(--color-text-primary);
      text-transform: none;

      :global(.count-stat-glyph) {
        color: var(--count-stat-glyph-color, var(--color-count));
      }

      .count-stat-value {
        @include heavy-heading-font;
      }

      .count-stat-label {
        color: var(--color-text-muted);
        font-family: var(--font-family-body);
      }
    }

    @include for-tablet-sm-and-below {
      &[data-label='wide'] .count-stat-label {
        @include visually-hidden;
      }
    }

    @include for-mobile {
      &[data-label='tablet'] .count-stat-label {
        @include visually-hidden;
      }
    }
  }
</style>
