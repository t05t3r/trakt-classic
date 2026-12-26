<script lang="ts">
  import { INERT_TRIGGER_PROPS } from '$lib/components/menus/INERT_TRIGGER_PROPS.ts';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { IconButtonProps } from './_internal/IconButtonProps.ts';
  import { toBlockedState } from './toBlockedState.ts';

  const {
    label,
    tooltip = label,
    icon: Glyph,
    glyphColor = 'help',
    blocked,
    ...rest
  }: IconButtonProps = $props();

  const blockedState = $derived(toBlockedState({ label, blocked }));
</script>

<!-- After the spread, so a trigger's untyped props cannot override them. -->
<button
  {...rest}
  type="button"
  class="trakt-icon-button"
  class:is-blocked={blockedState.isBlocked}
  aria-label={blockedState.name ?? label}
  {...blockedState.isBlocked ? INERT_TRIGGER_PROPS : {}}
  {@attach hint(() => blockedState.hint ?? { content: tooltip })}
>
  <Glyph class="icon-button-glyph" data-color={glyphColor} aria-hidden="true" />
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-icon-button {
    @include button-reset;
    @include icon-control;

    color: var(--color-text-help);

    :global(.icon-button-glyph) {
      @include icon-control-glyph;
    }

    :global(.icon-button-glyph[data-color='count']) {
      color: var(--color-count);
    }

    &:not(.is-blocked) {
      @include for-raised {
        @include icon-control-raised;
      }
    }

    &.is-blocked {
      @include blocked-control;
    }
  }
</style>
