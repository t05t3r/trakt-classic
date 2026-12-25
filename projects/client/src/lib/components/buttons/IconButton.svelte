<script lang="ts">
  import { INERT_TRIGGER_PROPS } from '$lib/components/menus/INERT_TRIGGER_PROPS.ts';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { IconButtonProps } from './_internal/IconButtonProps.ts';
  import { toBlockedState } from './toBlockedState.ts';

  const { label, icon: Glyph, blocked, ...rest }: IconButtonProps = $props();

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
  {@attach hint(() => blockedState.hint ?? { content: label })}
>
  <Glyph class="icon-button-glyph" aria-hidden="true" />
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-icon-button {
    @include button-reset;
    @include control-fade;

    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: var(--ni-30);
    height: var(--ni-30);
    border-radius: var(--border-radius-l);
    color: var(--color-text-help);

    @include for-mobile {
      width: var(--ni-34);
      height: var(--ni-34);
    }

    :global(.icon-button-glyph) {
      width: var(--ni-18);
      height: var(--ni-18);
      stroke-width: var(--icon-stroke-chrome);
    }

    &:not(.is-blocked) {
      @include for-raised {
        background: var(--color-control-fill-open);
        color: var(--color-text-primary);
      }
    }

    &.is-blocked {
      @include blocked-control;
    }
  }
</style>
