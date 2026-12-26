<script lang="ts">
  import { toBlockedState } from '$lib/components/buttons/toBlockedState.ts';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconSortAscending from '@tabler/icons-svelte/icons/sort-ascending';
  import IconSortDescending from '@tabler/icons-svelte/icons/sort-descending';
  import { INERT_TRIGGER_PROPS } from '../INERT_TRIGGER_PROPS.ts';
  import type { SortDirectionButtonProps } from './SortDirectionButtonProps.ts';

  const { direction, isReversed, isOneWay, onReverse }:
    SortDirectionButtonProps = $props();

  const label = m.button_label_sort_direction();
  const Glyph = $derived(
    direction === 'asc' ? IconSortAscending : IconSortDescending,
  );
  const blockedState = $derived(
    toBlockedState({
      label,
      blocked: isOneWay && m.tooltip_text_sort_one_direction(),
    }),
  );
</script>

<button
  type="button"
  class="trakt-sort-direction-button"
  class:is-blocked={blockedState.isBlocked}
  aria-label={blockedState.name ?? label}
  aria-pressed={isReversed}
  onclick={onReverse}
  {...blockedState.isBlocked ? INERT_TRIGGER_PROPS : {}}
  {@attach hint(() => blockedState.hint ?? { content: label })}
>
  <Glyph aria-hidden="true" />
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-sort-direction-button {
    @include button-reset;
    @include control-fade;

    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: var(--toolbar-row-height);
    height: var(--toolbar-row-height);
    // Its start border lies on the trigger's end border, one line between the two.
    margin-inline-start: var(--ni-neg-1);
    border: var(--ni-1) solid var(--color-control-border);
    border-start-end-radius: var(--border-radius-l);
    border-end-end-radius: var(--border-radius-l);
    background: var(--color-control-fill);
    color: var(--color-text-primary);

    &[aria-pressed='true'] {
      color: var(--color-toggle-selected);
    }

    &:not(.is-blocked) {
      @include for-mouse {
        &:hover {
          background: var(--color-control-fill-open);
        }
      }
    }

    &.is-blocked {
      @include blocked-control;
    }

    :global(svg) {
      @include control-glyph;
    }
  }
</style>
