import { beforeNavigate, goto } from '$app/navigation';
import { ConfirmationType } from '$lib/features/confirmation/models/ConfirmationType.ts';
import { useConfirm } from '$lib/features/confirmation/useConfirm.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { createFocusRetention } from '$lib/utils/focus/createFocusRetention.ts';
import { firstTabbable } from '$lib/utils/focus/firstTabbable.ts';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import type { BeforeNavigate } from '@sveltejs/kit';
import {
  BehaviorSubject,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';
import { getContext, setContext, tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';

type CommentId = MediaComment['id'];

export type CommentFormTarget =
  | { kind: 'post' }
  // The card the form stands on, a reply's own included.
  | { kind: 'reply' | 'edit'; id: CommentId };

type TakesForm = (target: CommentFormTarget) => boolean;

export type CommentForms = {
  // Whether a target's form is the open one.
  isOpen: Observable<(target: CommentFormTarget) => boolean>;
  // The card of what was sent last, until it shows, a form opens or the page changes.
  sentId: Observable<CommentId | undefined>;
  // Marks the button of a target's form, which takes the focus back from it.
  opener(target: CommentFormTarget): Attachment<HTMLElement>;
  // Opens the form, or closes it when it is the open one.
  toggle(target: CommentFormTarget): Promise<void>;
  close(): Promise<void>;
  // Closes the form that Trakt has accepted, `id` its new card's where there is one to focus.
  sent(id?: CommentId): void;
  // Hands the card of `sentId` the focus as it shows, unless the viewer has moved it on.
  receive(card: HTMLElement): void;
  // Applies what would take a form away, by default any on a card, once no draft is lost by it.
  whenFree(apply: () => void, takes?: TakesForm): Promise<void>;
  // Called by the mounted form; the release closes that form, and no other.
  hold(target: CommentFormTarget, isDraft: () => boolean): () => void;
};

type State = Readonly<
  | { open?: CommentFormTarget; sentId?: never }
  | { open?: never; sentId?: CommentId }
>;

const COMMENT_FORMS_KEY = Symbol('comment-forms');

const isOnCard: TakesForm = ({ kind }) => kind !== 'post';

const toKey = (target: CommentFormTarget) =>
  target.kind === 'post' ? target.kind : `${target.kind} ${target.id}`;

const isSame = (
  open: CommentFormTarget | undefined,
  target: CommentFormTarget,
) => open !== undefined && isShallowEqual(open, target);

function isMoving({ from, to }: BeforeNavigate): boolean {
  return from?.url.pathname !== to?.url.pathname ||
    from?.url.search !== to?.url.search;
}

// A task later: a press may close a menu or a panel, which first hands its focus on.
const waitForPress = () => new Promise<void>((resolve) => setTimeout(resolve));

// Whether a navigation takes the open form away while the document stays.
function isLeaving(
  { type, from, to, willUnload }: BeforeNavigate,
  open: CommentFormTarget,
): boolean {
  if (willUnload || !from || !to) return false;
  // The app's own write of the address, which the page stays for.
  if (type === 'goto' && to.route.id === from.route.id) return false;
  if (to.url.pathname !== from.url.pathname) return true;

  return isOnCard(open) && to.url.search !== from.url.search;
}

function retry(navigation: BeforeNavigate): void {
  // Through the history again: a goto would add an entry instead.
  if (navigation.type === 'popstate') return history.go(navigation.delta);
  // oxvelte-disable-next-line svelte/no-navigation-without-resolve -- a navigation's URL is resolved
  if (navigation.to) goto(navigation.to.url).catch(NOOP_FN);
}

/**
 * The one open form of the comments below, which asks before it loses a draft.
 * The caller stays mounted while it asks.
 */
export function createCommentForms(): CommentForms {
  const { confirmAsync } = useConfirm();
  const state = new BehaviorSubject<State>({});
  // The mounted form's own word on whether closing it loses text.
  let isHeldDraft: (() => boolean) | undefined;

  // Each form's button as the page draws it now, which may not be the one pressed.
  const openers = new Map<string, HTMLElement>();
  // The one that a form's focus went back to last.
  let returnedTo: HTMLElement | undefined;
  const { remember, settle } = createFocusRetention();

  const opener =
    (target: CommentFormTarget): Attachment<HTMLElement> => (button) => {
      const key = toKey(target);
      openers.set(key, button);
      return () => {
        if (openers.get(key) === button) openers.delete(key);
      };
    };

  // Once the form has left, unless the focus has moved on by then.
  const returnFocus = async (target: CommentFormTarget | undefined) => {
    await tick();
    returnedTo = target && openers.get(toKey(target));
    if (!returnedTo) return;

    remember(returnedTo);
    settle(null);
  };

  const receive = (card: HTMLElement) => {
    state.next({});
    const { activeElement } = document;
    if (activeElement !== document.body && activeElement !== returnedTo) return;
    firstTabbable(card)?.focus();
  };

  const isOpen = (target: CommentFormTarget) =>
    isSame(state.value.open, target);
  const hasDraft = () => isHeldDraft?.() ?? false;

  // Applies what closes any open form, once no draft is lost by it.
  const release = async (apply: () => void) => {
    if (hasDraft()) {
      const isDiscarded = await confirmAsync({
        type: ConfirmationType.DiscardChanges,
      });
      if (!isDiscarded) return;
    }

    // First, so a navigation that `apply` starts finds no draft to ask about.
    state.next({});
    apply();
  };

  const whenFree = async (apply: () => void, takes = isOnCard) => {
    const { open } = state.value;
    if (open && !takes(open)) return apply();

    // So the question gives the focus back to where the press has left it.
    if (hasDraft()) await waitForPress();
    return release(apply);
  };

  const toggle = (target: CommentFormTarget) => {
    const next = isOpen(target) ? {} : { open: target };
    return release(() => state.next(next));
  };

  beforeNavigate((navigation) => {
    const { open } = state.value;
    // A card on another page, or back on this one, is no longer news.
    if (!open && isMoving(navigation)) state.next({});
    if (!open || !isLeaving(navigation, open)) return;

    if (!hasDraft()) return state.next({});
    // Now, since the answer comes too late to stop it.
    navigation.cancel();
    void release(() => retry(navigation));
  });

  const hold = (target: CommentFormTarget, isDraft: () => boolean) => {
    isHeldDraft = isDraft;

    return () => {
      if (isHeldDraft === isDraft) isHeldDraft = undefined;
      if (isOpen(target)) state.next({});
    };
  };

  return setContext(COMMENT_FORMS_KEY, {
    isOpen: state.pipe(
      map(({ open }) => open),
      distinctUntilChanged(),
      map((open) => (target) => isSame(open, target)),
    ),
    sentId: state.pipe(map(({ sentId }) => sentId), distinctUntilChanged()),
    opener,
    toggle,
    close: () => {
      const { open } = state.value;
      return release(() => void returnFocus(open));
    },
    sent: (sentId?: CommentId) => {
      const { open } = state.value;
      state.next({ sentId });
      void returnFocus(open);
    },
    receive,
    whenFree,
    hold,
  });
}

export function useCommentForms(): CommentForms {
  return assertDefined(
    getContext<CommentForms | undefined>(COMMENT_FORMS_KEY),
    'useCommentForms must be used below createCommentForms',
  );
}
