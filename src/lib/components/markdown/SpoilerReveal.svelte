<script lang="ts">
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconEyeOff from '@tabler/icons-svelte/icons/eye-off';
  import { tick, untrack } from 'svelte';
  import type { SpoilerRevealProps } from './SpoilerRevealProps.ts';

  const { children, display, revealed = false, onreveal }: SpoilerRevealProps =
    $props();

  const tag = $derived(display === 'inline' ? 'span' : 'div');

  let root: HTMLElement | undefined = $state();
  let content: HTMLElement | undefined = $state();
  // Never conceals again once shown, so the focus is never left in content turned inert.
  let wasRevealed = $state(false);
  const isRevealed = $derived(wasRevealed || revealed);

  // The button leaves once revealed, so the focus it held moves to the
  // content, once it is no longer inert.
  const focusContent = async () => {
    await tick();
    content?.focus({ preventScroll: true });
  };

  // Before the update, while the button that leaves can still hold the focus.
  $effect.pre(() => {
    if (!revealed || untrack(() => wasRevealed)) return;
    // Concealed, the content is inert, so only the button can hold it.
    const heldFocus = untrack(() => root)?.contains(document.activeElement);
    wasRevealed = true;
    if (heldFocus) void focusContent();
  });

  const reveal = () => {
    wasRevealed = true;
    void focusContent();
    onreveal?.();
  };
</script>

<svelte:element
  this={tag}
  bind:this={root}
  class={['trakt-spoiler-reveal', { 'is-concealed': !isRevealed }]}
  data-display={display}
>
  <!-- No line break may follow it: it would print as a space after the words. -->
  <svelte:element
    this={tag}
    bind:this={content}
    class={['spoiler-content', { 'is-blurred': !isRevealed }]}
    inert={isRevealed ? undefined : true}
    tabindex="-1"
  >
    {@render children()}
  </svelte:element>{#if !isRevealed && display === 'block'}
    <div class="reveal-spoilers">
      <BorderedButton
        label={m.button_text_reveal_spoilers()}
        glyphColor="help"
        aria-expanded="false"
        onclick={reveal}
      >
        {#snippet glyph()}<IconEyeOff />{/snippet}
      </BorderedButton>
    </div>
  {:else if !isRevealed}
    <button
      type="button"
      class="reveal-button"
      aria-expanded="false"
      aria-label={m.button_label_show_spoiler()}
      onclick={reveal}
    ></button>
  {/if}
</svelte:element>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-spoiler-reveal {
    position: relative;

    /* A wrapped inline box would stretch the button over its neighbours. */
    &[data-display='inline'].is-concealed {
      @include control-fade;

      display: inline-block;
      border-radius: var(--border-radius-s);

      @include for-mouse {
        &:hover {
          background: var(--color-menu-fill-raised);
        }
      }
    }

    .spoiler-content {
      /* It takes focus only from script, once the button leaves. */
      @include no-focus-ring;

      &.is-blurred {
        @include spoiler-blur;
      }
    }

    .reveal-button {
      @include button-reset;
      @include hit-area;

      position: absolute;
      inset: 0;
      border-radius: inherit;
    }

    /* Over the middle of the content, and past its edges when it is smaller than the button. */
    .reveal-spoilers {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
</style>
