<script lang="ts">
  import { INERT_TRIGGER_PROPS } from '$lib/components/menus/INERT_TRIGGER_PROPS.ts';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import IconCaretDownFilled from '@tabler/icons-svelte/icons/caret-down-filled';
  import type { BorderedButtonProps } from './_internal/BorderedButtonProps.ts';
  import { toBlockedState } from './toBlockedState.ts';

  const {
    label,
    accessibleName,
    look,
    glyph,
    glyphColor = 'count',
    figure,
    hasCaret = false,
    isLabelHiddenOnPhone = false,
    blocked,
    ...rest
  }: BorderedButtonProps = $props();

  const blockedState = $derived(
    toBlockedState({
      label: accessibleName ?? (figure ? `${figure} ${label}` : label),
      blocked,
    }),
  );
</script>

<!-- After the spread, so a `Popover`'s untyped trigger props cannot override them. -->
<button
  {...rest}
  type="button"
  class="trakt-bordered-button no-wrap"
  class:has-glyph={glyph}
  class:has-figure={figure}
  class:is-label-hidden-on-phone={isLabelHiddenOnPhone}
  class:is-blocked={blockedState.isBlocked}
  data-look={look}
  aria-label={blockedState.name ?? accessibleName}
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
  <!-- The space parts the name's words; the margin parts the drawn ones. -->
  {#if figure}<span class="bordered-button-figure">{figure}</span>{/if}
  <span class="bordered-button-label">{label}</span>
  {#if hasCaret}
    <IconCaretDownFilled
      class="bordered-button-caret trakt-icon-expander"
      aria-hidden="true"
    />
  {/if}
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
      @include control-box-glyph;

      &[data-color='tertiary'] {
        color: var(--color-text-tertiary);
      }

      &[data-color='help'] {
        color: var(--color-text-help);

        :global(svg) {
          stroke-width: var(--icon-stroke-badge);
        }
      }
    }

    .bordered-button-figure {
      @include heavy-heading-font;

      margin-inline-end: var(--ni-4);
    }

    :global(.bordered-button-caret) {
      @include trigger-caret;

      margin-inline-start: var(--ni-5);
    }

    &:not(.is-blocked) {
      @include for-raised {
        @include control-box-raised;

        :global(.bordered-button-caret) {
          color: var(--color-text-primary);
        }
      }
    }

    // The viewer's own mark: raised, only its border changes.
    &[data-look='own'] {
      border-color: var(--color-action-list-darken);
      background: var(--color-action-list-darken);

      &:not(.is-blocked) {
        @include for-raised {
          border-color: var(--color-reaction-own-text);
          background: var(--color-action-list-darken);
        }
      }
    }

    &[data-look='spoiler'] {
      border-color: var(--color-mark-spoiler-border);
      background: var(--color-mark-spoiler-fill);
      color: var(--color-mark-spoiler-text);

      .bordered-button-glyph {
        color: inherit;
      }

      &:not(.is-blocked) {
        @include for-raised {
          border-color: var(--color-mark-spoiler-text);
          background: var(--color-mark-spoiler-fill);
        }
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

        // Alone, it has nothing after it.
        &:not(.has-figure) .bordered-button-glyph,
        .bordered-button-figure {
          margin-inline-end: var(--ni-0);
        }

        .bordered-button-label {
          @include visually-hidden;
        }
      }
    }
  }
</style>
