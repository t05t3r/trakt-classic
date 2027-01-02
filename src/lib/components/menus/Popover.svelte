<script lang="ts">
  import { keepOpenWhileComposing } from '#lib/utils/events/keepOpenWhileComposing.ts';
  import { FOCUSABLE_CONTROLS } from '#lib/utils/focus/FOCUSABLE_CONTROLS.ts';
  import { getDocumentDirection } from '#lib/utils/intl/getDocumentDirection.ts';
  import { Popover } from 'bits-ui';
  import type { PopoverProps } from './_internal/PopoverProps.ts';
  import { toCollisionPadding } from './_internal/toCollisionPadding.ts';
  import { holdOpenFlyout } from './openFlyouts.ts';

  let {
    label,
    trigger,
    anchor,
    children,
    side = 'bottom',
    align,
    isEndInset = false,
    variant = 'default',
    width,
    open = $bindable(false),
  }: PopoverProps = $props();
  // The content drops its own id, so the dialog carries the one the trigger's aria-controls names.
  const id = $props.id();
  const dir = getDocumentDirection();

  let triggerRef = $state<HTMLElement | null>(null);
  let contentRef = $state<HTMLElement | null>(null);
  let pressedControl: HTMLElement | null = null;
  let pressPointer = '';

  // Read at the close, since the parent's anchor follows its current control.
  const ownControl = $derived(triggerRef ?? anchor);

  const close = () => {
    open = false;
  };

  // The cleanup releases the hold on a close and on a destroy while open.
  $effect(() => {
    if (!open || !ownControl) return;

    return holdOpenFlyout({
      control: ownControl,
      contains: (node) => !!contentRef?.contains(node),
      close,
    });
  });

  // The target says what was pressed, since Safari does not focus a pressed button.
  const otherControlAt = (target: EventTarget | null) => {
    if (!(target instanceof Element) || ownControl?.contains(target)) {
      return null;
    }
    return target.closest<HTMLElement>(FOCUSABLE_CONTROLS);
  };

  // Out of the tab order, so not a control the close hands the focus to, yet a press still focuses it.
  const takesFocusOnly = (target: EventTarget | null) =>
    target instanceof Element && !!target.closest('[tabindex="-1"]');

  const notePressPointer = ({ pointerType }: PointerEvent) => {
    pressPointer = pointerType;
  };

  // Chromium scrolls a date input the trap pulls the focus back to, even with preventScroll,
  // so a mouse press on another control doesn't move the focus: the close hands it over.
  const holdFocusThroughPress = (event: MouseEvent) => {
    if (pressPointer !== 'mouse') return;
    if (event.target instanceof Node && contentRef?.contains(event.target)) {
      return;
    }
    if (otherControlAt(event.target) || takesFocusOnly(event.target)) {
      event.preventDefault();
    }
  };

  $effect(() => {
    if (!open) return;

    document.addEventListener('pointerdown', notePressPointer, true);
    document.addEventListener('mousedown', holdFocusThroughPress, true);

    return () => {
      document.removeEventListener('pointerdown', notePressPointer, true);
      document.removeEventListener('mousedown', holdFocusThroughPress, true);
    };
  });

  const handleOutsidePress = ({ target }: PointerEvent) => {
    pressedControl = otherControlAt(target);
    // bits-ui leaves a press anywhere on the anchor to a trigger, which may be a part of it or missing.
    if (target instanceof Node && triggerRef?.contains(target)) return;
    close();
  };

  // The trap can hold the focus in the content through a press, so that is not taken.
  const isFocusTaken = () => {
    const active = document.activeElement;
    return !!active && active !== document.body && !contentRef?.contains(active);
  };

  const returnFocus = (event: Event) => {
    event.preventDefault();
    const pressed = pressedControl;
    pressedControl = null;
    // A menu the press opened may already hold the focus.
    if (pressed && isFocusTaken()) return;
    (pressed ?? ownControl)?.focus({ preventScroll: true });
  };
</script>

<Popover.Root bind:open>
  {#if trigger}
    <Popover.Trigger bind:ref={triggerRef}>
      {#snippet child({ props })}
        {@render trigger({ props })}
      {/snippet}
    </Popover.Trigger>
  {/if}
  <Popover.Portal>
    <Popover.Content
      bind:ref={contentRef}
      {id}
      {side}
      {align}
      collisionPadding={toCollisionPadding({ dir, align, isEndInset })}
      {dir}
      customAnchor={anchor}
      onEscapeKeydown={keepOpenWhileComposing}
      onInteractOutside={handleOutsidePress}
      onCloseAutoFocus={returnFocus}
    >
      {#snippet child({ wrapperProps, props })}
        <div {...wrapperProps}>
          <div
            {...props}
            {id}
            class="trakt-popover"
            data-variant={variant}
            data-end-inset={isEndInset || undefined}
            style:--popover-width={width}
            role="dialog"
            aria-label={label}
          >
            {@render children()}
          </div>
        </div>
      {/snippet}
    </Popover.Content>
  </Popover.Portal>
</Popover.Root>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-popover {
    @include menu-panel-look;

    // The room on the panel's side, and at least half the window less half the trigger.
    // One side always has that half, so content at it overflows a shorter side and the panel turns.
    --flyout-room: calc(
      max(
          50dvh - var(--bits-popover-anchor-height) / 2,
          var(--bits-popover-content-available-height)
        ) -
        var(--ni-12)
    );

    box-sizing: border-box;
    // Less a VIEWPORT_GAP on either side; bits-ui's available width would shrink in a pinch zoom.
    max-width: min(var(--popover-width), calc(100vw - var(--ni-20)));
    padding: var(--popover-padding-block) var(--popover-padding-inline);
    z-index: var(--layer-menu);

    &[data-variant='flush'] {
      inline-size: var(--popover-width);
      padding: var(--ni-0);
    }
  }
</style>
