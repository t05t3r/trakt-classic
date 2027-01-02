import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '#mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { PERSONAL_MEDIA_LIST_PROGRESS } from '#mocks/data/lists/PERSONAL_MEDIA_LIST_PROGRESS.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { stubClipboard } from '#test/beds/environment/stubClipboard.ts';
import { progressLinkUrl } from '#test/beds/lists/progressLinkUrl.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ListRowActions from './ListRowActions.svelte';

const NAME = 'Silos';

const SHARED = { href: OFFICIAL_LIST_PAGE_PATH, name: NAME };
const LINKED = { ...SHARED, progress: PERSONAL_MEDIA_LIST_PROGRESS, count: 1 };

const share = () => screen.getByRole('button', { name: 'Share "Silos"' });
const progressLink = () => screen.getByRole('link', { name: 'View watched progress for "Silos"' });

const progressSlot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.list-row-progress-slot');

describe('component: ListRowActions', () => {
  it("should copy the list's address on this site", async () => {
    const written = stubClipboard();
    renderComponent(ListRowActions, {
      props: { ...SHARED, count: 1 },
    });

    await userEvent.click(share());

    await waitFor(() =>
      expect(written).toEqual([`${window.location.origin}${OFFICIAL_LIST_PAGE_PATH}`]),
    );
  });

  it("should link to the progress page narrowed to the list's shows", () => {
    const { container } = renderComponent(ListRowActions, {
      props: LINKED,
    });

    const url = progressLinkUrl(container);

    expect(url?.pathname).toBe('/users/me/progress');
    expect(Object.fromEntries(url?.searchParams ?? [])).toEqual({ list: 'harry_du_bois/5678' });
  });

  it('should show no progress link without a progress filter', () => {
    const { container } = renderComponent(ListRowActions, {
      props: { ...SHARED, count: 1 },
    });

    expect(progressLinkUrl(container)).toBeNull();
  });

  it("should hold the progress link's place after Share, empty, hidden and unfocusable, while the count is not known", () => {
    const { container } = renderComponent(ListRowActions, {
      props: { ...LINKED, count: undefined },
    });

    const slot = assertDefined(progressSlot(container));
    slot.focus();

    expect(progressLinkUrl(container)).toBeNull();
    expect(follows(share(), slot)).toBe(true);
    expect(slot.childNodes).toHaveLength(0);
    expect(slot).toHaveAttribute('aria-hidden', 'true');
    expect(slot).not.toHaveFocus();
  });

  it.each([
    { state: 'beside the link', props: LINKED },
    { state: 'on an empty list', props: { ...LINKED, count: 0 } },
    { state: 'once the count failed', props: { ...LINKED, count: null } },
    { state: 'without a progress filter', props: { ...SHARED, count: 1 } },
    {
      state: 'without a progress filter, its count not known',
      props: { ...SHARED, count: undefined },
    },
  ])('should hold no empty place $state, so Share or the link ends the row', ({ props }) => {
    const { container } = renderComponent(ListRowActions, { props });

    expect(progressSlot(container)).toBeNull();
  });

  it.each([
    { state: 'an empty list', count: 0 },
    { state: 'a list whose count failed', count: null },
  ])('should show Share but no progress link on $state', ({ count }) => {
    const { container } = renderComponent(ListRowActions, { props: { ...LINKED, count } });

    expect(share()).toBeInTheDocument();
    expect(progressLinkUrl(container)).toBeNull();
  });

  it('should name both actions after the list', () => {
    renderComponent(ListRowActions, {
      props: LINKED,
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
      props: LINKED,
    });

    await userEvent.hover(control());

    await waitFor(() => expect(control()).toHaveAccessibleDescription(label));
  });

  it('should hide its glyphs from assistive technology', () => {
    const { container } = renderComponent(ListRowActions, {
      props: LINKED,
    });

    expect(
      Array.from(container.querySelectorAll('svg'), (glyph) => glyph.getAttribute('aria-hidden')),
    ).toEqual(['true', 'true']);
  });
});
