<script lang="ts">
  import PendingSpinner from '$lib/components/feedback/PendingSpinner.svelte';
  import { INERT_TRIGGER_PROPS } from '$lib/components/menus/INERT_TRIGGER_PROPS.ts';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { AccentButtonProps } from './_internal/AccentButtonProps.ts';
  import { toBlockedState } from './toBlockedState.ts';

  const {
    label,
    glyph,
    isBusy = false,
    blocked,
    type = 'button',
    ...rest
  }: AccentButtonProps = $props();

  const blockedState = $derived(toBlockedState({ label, blocked }));

  // `aria-disabled` alone would let a press submit the form.
  const REFUSED_PROPS = {
    ...INERT_TRIGGER_PROPS,
    onclick: (event: MouseEvent) => event.preventDefault(),
  };
</script>

<!-- After the spread, so a trigger's untyped props cannot override them. -->
<button
  {...rest}
  {type}
  class="trakt-accent-button no-wrap"
  class:has-glyph={glyph}
  class:is-blocked={blockedState.isBlocked}
  aria-label={blockedState.name}
  aria-busy={isBusy}
  {...blockedState.isBlocked || isBusy ? REFUSED_PROPS : {}}
  {@attach hint(() => blockedState.hint)}
>
  {#if glyph}
    <span class="accent-button-glyph" aria-hidden="true">{@render glyph()}</span>
  {/if}
  <span class="accent-button-label">{label}</span>
  {#if isBusy}
    <span class="accent-button-spinner"><PendingSpinner /></span>
  {/if}
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-accent-button {
    @include accent-button;
    @include control-fade;

    position: relative;

    &.has-glyph {
      @include heavy-heading-font;

      display: inline-flex;
      align-items: center;
      padding-inline-start: var(--ni-10);
      font-size: var(--font-size-text-small);
      line-height: var(--ni-20);
      text-transform: uppercase;
    }

    .accent-button-glyph {
      @include control-box-glyph;

      color: inherit;

      :global(svg) {
        stroke-width: var(--icon-stroke-badge);
      }
    }

    &[aria-expanded='true'] {
      @include control-box-raised;
    }

    &[aria-busy='true'] {
      cursor: default;
    }

    // Not `visibility: hidden`, which would take the button's name with it.
    &[aria-busy='true'] :is(.accent-button-glyph, .accent-button-label) {
      opacity: 0;
    }

    &.is-blocked {
      @include blocked-control;
    }

    .accent-button-spinner {
      --pending-spinner-size: var(--icon-size-button);
      --pending-spinner-stroke: var(--icon-stroke-badge);

      position: absolute;
      inset: var(--ni-0);
      display: grid;
      place-items: center;
    }
  }
</style>
