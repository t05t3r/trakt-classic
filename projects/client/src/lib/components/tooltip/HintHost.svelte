<script lang="ts">
  import { flushSync, onMount } from 'svelte';
  import HintTooltip from './_internal/HintTooltip.svelte';
  import {
    closestHinted,
    hideHint,
    readHint,
    showHint,
    shownHinted,
  } from './hint.svelte.ts';

  const OPEN_DELAY = 150;

  let hovered: HTMLElement | null = null;
  let opening: ReturnType<typeof setTimeout> | undefined;
  let focusFrame = 0;
  let pressPointer = '';
  let isTapped = $state(false);

  // At most one, in a list that keeps each tooltip to the element it opened for.
  const open = $derived.by(() => {
    const element = shownHinted();
    const hint = element && readHint(element);
    return element && hint ? [{ element, hint }] : [];
  });

  const hide = () => {
    const element = shownHinted();
    if (element) hideHint(element);
  };

  const isShownAround = (target: EventTarget | null) =>
    target instanceof Node && shownHinted()?.contains(target);

  const isInTooltip = (target: EventTarget | null) =>
    target instanceof Element && target.closest('.trakt-tooltip') !== null;

  const show = (element: HTMLElement, byTap = false) => {
    clearTimeout(opening);
    isTapped = byTap;
    showHint(element);
  };

  // The scroll that reveals a focused element fires before the next frame's callbacks.
  const dismiss = (element: HTMLElement) => {
    if (focusFrame === 0) hideHint(element);
  };

  const enter = (next: HTMLElement | null) => {
    if (next === hovered) return;

    // Any other tooltip closes as the pointer leaves both it and its element.
    if (hovered && readHint(hovered)?.isPassThrough) hideHint(hovered);
    hovered = next;
    clearTimeout(opening);
    if (next) opening = setTimeout(() => show(next), OPEN_DELAY);
  };

  const trackHover = ({ target, pointerType }: PointerEvent) => {
    if (pointerType === 'touch') return;

    const next = closestHinted(target);
    // Still over the shown element, so an inner element's hint takes over.
    if (next !== shownHinted() && isShownAround(target)) hide();
    enter(next);
  };

  // No element takes the pointer as it leaves the window.
  const trackLeave = ({ relatedTarget }: PointerEvent) => {
    if (!relatedTarget) enter(null);
  };

  const trackPress = ({ target }: Event) => {
    const pressed = closestHinted(target);
    if (pressed && readHint(pressed)?.keepOpenOnPress) return;

    clearTimeout(opening);
    if (isShownAround(target)) hide();
  };

  // Noted for the click, since iOS Safari says "mouse" for a tap's own.
  const notePressPointer = ({ pointerType }: PointerEvent) => {
    pressPointer = pointerType;
  };

  // A touch that scrolls the page ends in no click, so it would pass for the next click's press.
  const forgetPressPointer = () => {
    pressPointer = '';
  };

  const trackKey = ({ key }: KeyboardEvent) => {
    forgetPressPointer();
    // Gone before the key goes on, since an open tooltip would keep it from the panel under it.
    if (key === 'Escape' || key === 'Tab') flushSync(hide);
  };

  // Heard before the control's own handler, whose write may block the control.
  const trackTap = ({ target }: MouseEvent) => {
    const isTap = pressPointer === 'touch';
    // Once per press, so a click with no press of its own is not taken for a tap.
    forgetPressPointer();
    if (!isTap) return;

    // Only now: gone at the press, it would leave the click to what is under it.
    if (isTapped && isInTooltip(target)) return hide();

    const tapped = closestHinted(target);
    if (tapped && readHint(tapped)?.keepOpenOnPress) show(tapped, true);
  };

  // Its own focus or, where its hint asks for it, that of the link inside it.
  const takesFocus = (element: HTMLElement, target: Element) =>
    target === element ||
    (readHint(element)?.opensOnFocusWithin && element.contains(target));

  const trackFocus = ({ target }: FocusEvent) => {
    if (!(target instanceof Element) || !target.matches(':focus-visible')) return;

    const hinted = closestHinted(target);
    if (!hinted || !takesFocus(hinted, target)) return;

    show(hinted);
    focusFrame = requestAnimationFrame(() => (focusFrame = 0));
  };

  const trackBlur = ({ target }: FocusEvent) => {
    const element = shownHinted();
    if (element && target instanceof Element && takesFocus(element, target)) {
      hideHint(element);
    }
  };

  onMount(() => () => {
    clearTimeout(opening);
    cancelAnimationFrame(focusFrame);
    hide();
  });
</script>

<svelte:document
  onpointerover={trackHover}
  onpointerout={trackLeave}
  onpointerdowncapture={notePressPointer}
  onpointercancelcapture={forgetPressPointer}
  onkeydowncapture={trackKey}
  onpointerdown={trackPress}
  onclick={trackPress}
  onclickcapture={trackTap}
  onfocusin={trackFocus}
  onfocusout={trackBlur}
/>

{#each open as { element, hint } (element)}
  <HintTooltip
    {element}
    {hint}
    {isTapped}
    ondismiss={() => dismiss(element)}
  />
{/each}
