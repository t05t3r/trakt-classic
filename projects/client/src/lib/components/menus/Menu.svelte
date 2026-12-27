<script lang="ts">
  import { getDocumentDirection } from '$lib/utils/intl/getDocumentDirection.ts';
  import { DropdownMenu } from 'bits-ui';
  import type { MenuProps } from './_internal/MenuProps.ts';
  import { INERT_TRIGGER_PROPS } from './INERT_TRIGGER_PROPS.ts';
  import { holdOpenFlyout } from './openFlyouts.ts';
  import { VIEWPORT_GAP } from './VIEWPORT_GAP.ts';

  const END_INSET = 5;

  const {
    label,
    trigger,
    children,
    align = 'start',
    isEndInset = false,
    isInert = false,
    isLimited = false,
    isTriggerWide = false,
    focusOnClose,
  }: MenuProps = $props();
  // The content drops its own id, so the menu element carries the one the
  // trigger's aria-controls names.
  const id = $props.id();
  const dir = getDocumentDirection();

  // The end inset is a margin inside the box bits-ui places, so it is part of the gap already.
  const endPadding = $derived(
    isEndInset && align === 'end' ? VIEWPORT_GAP - END_INSET : VIEWPORT_GAP,
  );
  const collisionPadding = $derived(
    dir === 'rtl'
      ? { left: endPadding, right: VIEWPORT_GAP }
      : { left: VIEWPORT_GAP, right: endPadding },
  );

  let open = $state(false);
  let triggerRef = $state<HTMLElement | null>(null);
  let contentRef = $state<HTMLElement | null>(null);
  let closedOutside = false;

  // The cleanup releases the hold on a close and on a destroy while open.
  $effect(() => {
    if (!open || !triggerRef) return;

    return holdOpenFlyout({
      control: triggerRef,
      contains: (node) => !!contentRef?.contains(node),
      close: () => (open = false),
    });
  });

  // bits-ui returns focus to the trigger after every close but an outside one.
  const settleFocus = (event: Event) => {
    const target = focusOnClose?.() ?? (closedOutside ? triggerRef : undefined);
    closedOutside = false;
    if (!target) return;

    event.preventDefault();
    target.focus({ preventScroll: true });
  };
</script>

<DropdownMenu.Root bind:open {dir}>
  <DropdownMenu.Trigger bind:ref={triggerRef}>
    {#snippet child({ props })}
      {@render trigger({
        props: isInert && !open ? { ...props, ...INERT_TRIGGER_PROPS } : props,
      })}
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Portal>
    <DropdownMenu.Content
      bind:ref={contentRef}
      {id}
      aria-label={label}
      {align}
      {collisionPadding}
      {dir}
      onInteractOutside={() => (closedOutside = true)}
      onCloseAutoFocus={settleFocus}
    >
      {#snippet child({ wrapperProps, props })}
        <div {...wrapperProps}>
          <div
            {...props}
            {id}
            class="trakt-menu"
            data-limited={isLimited || undefined}
            data-trigger-wide={isTriggerWide || undefined}
            data-end-inset={isEndInset || undefined}
          >
            {@render children()}
          </div>
        </div>
      {/snippet}
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-menu {
    // The available height leaves out the gap margin toward the trigger.
    --menu-available-height: calc(
      var(--bits-dropdown-menu-content-available-height) - var(--ni-2)
    );

    @include menu-panel-look;
    @include fallback-focus-target;

    box-sizing: border-box;
    min-width: var(--dropdown-min-width);
    max-height: var(--menu-available-height);
    overflow-y: auto;
    padding-block: var(--ni-5);
    z-index: var(--layer-menu);
    color: var(--color-text-tertiary);

    &[data-limited] {
      max-height: min(
        var(--menu-available-height),
        var(--dropdown-limit-height)
      );
    }

    &[data-trigger-wide] {
      width: var(--bits-dropdown-menu-anchor-width);
    }
  }
</style>
