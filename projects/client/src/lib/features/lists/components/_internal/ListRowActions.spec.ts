import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { PERSONAL_MEDIA_LIST_PROGRESS } from '$mocks/data/lists/PERSONAL_MEDIA_LIST_PROGRESS.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { stubClipboard } from '$test/beds/environment/stubClipboard.ts';
import { toastTexts } from '$test/beds/feedback/toastTexts.ts';
import { toastTone } from '$test/beds/feedback/toastTone.ts';
import { progressLinkUrl } from '$test/beds/lists/progressLinkUrl.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ListRowActions from './ListRowActions.svelte';

const NAME = 'Silos';

const share = () => screen.getByRole('button', { name: 'Share "Silos"' });
const progressLink = () =>
  screen.getByRole('link', { name: 'View watched progress for "Silos"' });

const progressSlot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.list-row-progress-slot');

describe('component: ListRowActions', () => {
  it("should copy the list's address on this site", async () => {
    const written = stubClipboard();
    renderComponent(ListRowActions, {
      props: { href: OFFICIAL_LIST_PAGE_PATH, name: NAME },
    });

    await userEvent.click(share());

    await waitFor(() =>
      expect(written).toEqual([
        `${window.location.origin}${OFFICIAL_LIST_PAGE_PATH}`,
      ])
    );
  });

  it('should say the link was copied, in the success tone', async () => {
    stubClipboard();
    renderComponent(ListRowActions, {
      props: { href: OFFICIAL_LIST_PAGE_PATH, name: NAME },
    });

    await userEvent.click(share());

    await waitFor(() =>
      expect(toastTexts()).toEqual(['Link copied to your clipboard!'])
    );
    expect(toastTexts(toastTone)).toEqual(['success']);
  });

  it.each(['refused', 'missing'] as const)(
    'should say the link was not copied, in the error tone, when the clipboard is %s',
    async (state) => {
      stubClipboard(state);
      renderComponent(ListRowActions, {
        props: { href: OFFICIAL_LIST_PAGE_PATH, name: NAME },
      });

      await userEvent.click(share());

      await waitFor(() =>
        expect(toastTexts()).toEqual(["Couldn't copy the link."])
      );
      expect(toastTexts(toastTone)).toEqual(['error']);
    },
  );

  it("should link to the progress page narrowed to the list's shows", () => {
    const { container } = renderComponent(ListRowActions, {
      props: {
        href: OFFICIAL_LIST_PAGE_PATH,
        name: NAME,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      },
    });

    const url = progressLinkUrl(container);

    expect(url?.pathname).toBe('/users/me/progress');
    expect(Object.fromEntries(url?.searchParams ?? []))
      .toEqual({ list: 'harry_du_bois/5678' });
  });

  it('should show no progress link without a progress filter', () => {
    const { container } = renderComponent(ListRowActions, {
      props: { href: OFFICIAL_LIST_PAGE_PATH, name: NAME },
    });

    expect(progressLinkUrl(container)).toBeNull();
  });

  it("should hold the progress link's place after Share, empty, hidden and unfocusable, while it shows no link", () => {
    const { container } = renderComponent(ListRowActions, {
      props: { href: OFFICIAL_LIST_PAGE_PATH, name: NAME },
    });

    const slot = assertDefined(progressSlot(container));
    slot.focus();

    expect(follows(share(), slot)).toBe(true);
    expect(slot.childNodes).toHaveLength(0);
    expect(slot).toHaveAttribute('aria-hidden', 'true');
    expect(slot).not.toHaveFocus();
  });

  it('should hold no empty place beside the progress link', () => {
    const { container } = renderComponent(ListRowActions, {
      props: {
        href: OFFICIAL_LIST_PAGE_PATH,
        name: NAME,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      },
    });

    expect(progressSlot(container)).toBeNull();
  });

  it('should name both actions after the list', () => {
    renderComponent(ListRowActions, {
      props: {
        href: OFFICIAL_LIST_PAGE_PATH,
        name: NAME,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      },
    });

    expect(share()).toBeInTheDocument();
    expect(progressLink()).toBeInTheDocument();
  });

  it.each([
    ['Share', share],
    ['View watched progress', progressLink],
  ])('should hint %s', async (label, control) => {
    stubClientRects();
    renderComponent(ListRowActions, {
      props: {
        href: OFFICIAL_LIST_PAGE_PATH,
        name: NAME,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      },
    });

    await userEvent.hover(control());

    await waitFor(() => expect(control()).toHaveAccessibleDescription(label));
  });

  it('should hide its glyphs from assistive technology', () => {
    const { container } = renderComponent(ListRowActions, {
      props: {
        href: OFFICIAL_LIST_PAGE_PATH,
        name: NAME,
        progress: PERSONAL_MEDIA_LIST_PROGRESS,
      },
    });

    expect(
      Array.from(
        container.querySelectorAll('svg'),
        (glyph) => glyph.getAttribute('aria-hidden'),
      ),
    ).toEqual(['true', 'true']);
  });
});
