<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import IconSettings from '@tabler/icons-svelte/icons/settings';
  import type { OptionsGearProps } from './OptionsGearProps.ts';

  const { id, isFolded, open, panelId, ontoggle, changed = false }:
    OptionsGearProps = $props();
</script>

<button
  {id}
  type="button"
  class="trakt-options-gear"
  class:is-folded={isFolded}
  aria-label={m.button_label_options()}
  aria-expanded={open}
  aria-controls={panelId}
  onclick={ontoggle}
>
  <IconSettings class="options-gear-icon" aria-hidden="true" />
  {#if changed}
    <span class="options-gear-dot" aria-hidden="true"></span>
  {/if}
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // An unfolded row shows its controls inline, so only a folded one toggles them.
  .trakt-options-gear {
    @include button-reset;
    @include control-fade;
    @include glyph-trigger-box;

    position: relative;
    display: none;
    // The next trigger's box starts here, so the two meet and do not overlap.
    margin-inline-end: var(--ni-neg-4);
    padding-inline-end: var(--ni-4);
    color: inherit;

    &.is-folded {
      display: flex;
      align-items: center;
    }

    :global(.options-gear-icon) {
      @include control-glyph(var(--icon-size-control));
    }

    // At the glyph's top end corner, ringed in the row's surface to stand clear of it.
    .options-gear-dot {
      position: absolute;
      inset-block-start: centred-offset(
        var(--control-height),
        var(--icon-size-control)
      );
      inset-inline-end: var(--ni-4);
      width: var(--ni-8);
      height: var(--ni-8);
      border-radius: var(--border-radius-round);
      background: var(--color-accent);
      box-shadow: var(--ni-0) var(--ni-0) var(--ni-0) var(--ni-2)
        var(--options-dot-ring-color);
    }
  }
</style>
