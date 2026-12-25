<script lang="ts">
  import { INERT_TRIGGER_PROPS } from '$lib/components/menus/INERT_TRIGGER_PROPS.ts';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { BorderedButtonProps } from './_internal/BorderedButtonProps.ts';
  import { toBlockedState } from './toBlockedState.ts';

  const {
    label,
    glyph,
    glyphColor = 'count',
    isLabelHiddenOnPhone = false,
    blocked,
    ...rest
  }: BorderedButtonProps = $props();

  const blockedState = $derived(toBlockedState({ label, blocked }));
</script>

<!-- After the spread, so a `Popover`'s untyped trigger props cannot override them. -->
<button
  {...rest}
  type="button"
  class="trakt-bordered-button no-wrap"
  class:has-glyph={glyph}
  class:is-label-hidden-on-phone={isLabelHiddenOnPhone}
  class:is-blocked={blockedState.isBlocked}
  aria-label={blockedState.name}
  {...blockedState.isBlocked ? INERT_TRIGGER_PROPS : {}}
  {@attach hint(() => blockedState.hint)}
>
  {#if glyph}
    <span
      class="bordered-button-glyph"
      data-color={glyphColor}
      aria-hidden="true"
    >
      {@render glyph()}
    </span>
  {/if}
  <span class="bordered-button-label">{label}</span>
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-bordered-button {
    @include control-box;
    @include control-fade;
    @include control-font;

    display: inline-flex;
    align-items: center;
    padding-inline: var(--dropdown-padding-inline);
    color: var(--color-text-primary);
    cursor: pointer;

    &.has-glyph {
      padding-inline-start: var(--ni-10);
    }

    .bordered-button-glyph {
      display: flex;
      margin-inline-end: var(--ni-6);

      :global(svg) {
        width: var(--icon-size-count-stat);
        height: var(--icon-size-count-stat);
      }

      &[data-color='count'] {
        color: var(--color-count);

        :global(svg) {
          stroke-width: var(--icon-stroke-chrome);
        }
      }

      &[data-color='help'] {
        color: var(--color-text-help);

        :global(svg) {
          stroke-width: var(--icon-stroke-badge);
        }
      }
    }

    &:not(.is-blocked) {
      @include for-raised {
        @include control-box-raised;
      }
    }

    &.is-blocked {
      @include blocked-control;
    }

    &.is-label-hidden-on-phone {
      @include for-mobile {
        position: relative;
        // The label's line gave the height.
        height: var(--toolbar-row-height);
        padding-inline: var(--ni-10);

        .bordered-button-glyph {
          margin-inline-end: var(--ni-0);
        }

        .bordered-button-label {
          @include visually-hidden;
        }
      }
    }
  }
</style>
