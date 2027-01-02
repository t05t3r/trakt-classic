import { beforeNavigate, goto } from '$app/navigation';
import { useSearchType } from '$lib/features/search/stores/useSearchType.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { tabTexts } from '$test/beds/dom/tabTexts.ts';
import { emulateFocusVisible } from '$test/beds/focus/emulateFocusVisible.ts';
import { closeFromOutside } from '$test/beds/menus/closeFromOutside.ts';
import { expectClosedOn } from '$test/beds/menus/expectClosedOn.ts';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import HintsHost from '$test/beds/tooltip/HintsHost.svelte';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { fireNavigation } from '$test/beds/url/fireNavigation.ts';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NavbarSearch from './NavbarSearch.svelte';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  phone: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const renderSearch = () =>
  renderComponent(NavbarSearch, { props: {}, factory: useSearchType });

const trigger = () => screen.getByRole('button', { name: 'Search' });
const panel = () => screen.queryByRole('dialog', { name: 'Search' });
const field = () => screen.getByRole('searchbox', { name: 'Search' });
const closeX = () => screen.queryByRole('button', { name: 'Close' });
const escHint = () => screen.getByRole('button', { name: 'Esc Close' });
const typeTab = (name: string) => screen.getByRole('tab', { name });

const openPanel = () => openDialogByClick('Search', 'Search');

const CLOSES = [
  { way: 'Escape', close: () => userEvent.keyboard('{Escape}') },
  { way: 'a press outside', close: () => closeFromOutside(panel) },
  { way: 'its Esc hint', close: () => userEvent.click(escHint()) },
  { way: 'a navigation', close: () => fireNavigation(beforeNavigate) },
];

describe('component: NavbarSearch', () => {
  beforeEach(() => {
    setLayout('desktop');
    // The dialog gives its first focus only to a control with a box.
    stubClientRects();
  });

  it('should open the panel from the icon, with the focus in its field', async () => {
    renderSearch();

    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(panel()).not.toBeInTheDocument();

    await openPanel();

    await waitFor(() => expect(field()).toHaveFocus());
    expect(panel()).toContainElement(field());
    expect(field()).toHaveAttribute('autocomplete', 'off');
  });

  it('should show its name in a tooltip', async () => {
    renderSearch();

    expect(await hoverTooltipLines(trigger())).toEqual(['Search']);
  });

  it('should mark its icon as expanded while the panel is open', async () => {
    renderSearch();
    const icon = trigger();

    await openPanel();
    expect(icon).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    expect(icon).toHaveAttribute('aria-expanded', 'false');
  });

  it('should open the panel on a slash, which the field does not take', async () => {
    renderSearch();

    await userEvent.keyboard('/');

    await waitFor(() => expect(field()).toHaveFocus());
    expect(field()).toHaveValue('');
  });

  it('should take the focus from an element whose hint shows', async () => {
    emulateFocusVisible();
    render(HintsHost);
    renderSearch();
    const poster = screen.getByRole('link', { name: 'Poster' });
    await userEvent.keyboard('{Shift}');
    poster.focus();
    await waitFor(() =>
      expect(poster).toHaveAccessibleDescription('The poster')
    );

    await userEvent.keyboard('/');

    await waitFor(() => expect(field()).toHaveFocus());
  });

  it('should take the focus from a hint that opens with it', async () => {
    render(HintsHost);
    renderSearch();
    const poster = screen.getByRole('link', { name: 'Poster' });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    // The hint's hover delay ends in the frame the panel opens in.
    await fireEvent.pointerOver(poster);
    await fireEvent.keyDown(document.body, { key: '/' });
    vi.advanceTimersByTime(150);
    vi.useRealTimers();

    await waitFor(() =>
      expect(poster).toHaveAccessibleDescription('The poster')
    );
    await waitFor(() => expect(field()).toHaveFocus());
  });

  it('should keep the browser from acting on the slash that opens the panel', async () => {
    renderSearch();

    expect(await fireEvent.keyDown(document.body, { key: '/' })).toBe(false);
  });

  it('should leave a slash it ignores to the page', async () => {
    renderSearch();

    expect(await fireEvent.keyDown(mountElement('input'), { key: '/' }))
      .toBe(true);
    expect(panel()).not.toBeInTheDocument();
  });

  it('should take a slash typed in its field as text', async () => {
    renderSearch();
    await openPanel();

    await userEvent.type(field(), '9/11');

    expect(field()).toHaveValue('9/11');
  });

  it('should keep the repeats of a held slash out of its field', async () => {
    renderSearch();
    await openPanel();

    expect(await fireEvent.keyDown(field(), { key: '/', repeat: true }))
      .toBe(false);
  });

  it('should let any other held key repeat in its field', async () => {
    renderSearch();
    await openPanel();

    expect(await fireEvent.keyDown(field(), { key: '9', repeat: true }))
      .toBe(true);
  });

  it('should let a held slash repeat in a field of the page', async () => {
    renderSearch();

    expect(
      await fireEvent.keyDown(mountElement('input'), {
        key: '/',
        repeat: true,
      }),
    ).toBe(true);
  });

  describe.each(CLOSES)('closed by $way', ({ close }) => {
    it('should return the focus to the icon that opened it', async () => {
      renderSearch();
      const icon = trigger();
      // Safari does not focus a pressed button, as a bare click event does not here.
      await fireEvent.click(icon);
      await waitFor(() => expect(field()).toHaveFocus());

      await close();

      await expectClosedOn(panel, () => icon);
    });

    it('should return the focus to where a slash was pressed', async () => {
      renderSearch();
      const link = mountElement('button');
      link.focus();
      await userEvent.keyboard('/');
      await waitFor(() => expect(field()).toHaveFocus());

      await close();

      await expectClosedOn(panel, () => link);
    });

    it('should show the term again when it reopens', async () => {
      renderSearch();
      await openPanel();
      await userEvent.type(field(), 'silo');

      await close();
      await waitFor(() => expect(panel()).not.toBeInTheDocument());
      await fireEvent.click(trigger());

      expect(field()).toHaveValue('silo');
    });
  });

  it('should offer the five types under the name Type', async () => {
    renderSearch();
    await openPanel();

    expect(screen.getByRole('tablist', { name: 'Type' })).toBeInTheDocument();
    expect(tabTexts()).toEqual([
      'Shows & Movies',
      'Shows',
      'Movies',
      'People',
      'Lists',
    ]);
  });

  it('should open on the type the app holds', async () => {
    const { setType } = await renderSearch().hooks;
    setType('movies');

    await openPanel();

    expect(typeTab('Movies')).toHaveAttribute('aria-selected', 'true');
  });

  it("should set the app's type from a type button, in place", async () => {
    const { type } = await renderSearch().hooks;
    await openPanel();

    await userEvent.click(typeTab('People'));

    expect(await readKnown(type)).toBe('people');
    expect(typeTab('People')).toHaveAttribute('aria-selected', 'true');
    expect(panel()).toBeInTheDocument();
    expect(goto).not.toHaveBeenCalled();
  });

  it('should show no close x on desktop', async () => {
    renderSearch();
    await openPanel();

    expect(escHint()).toBeInTheDocument();
    expect(closeX()).not.toBeInTheDocument();
  });

  it('should close from the large x beside its field on phones', async () => {
    setLayout('phone');
    renderSearch();
    await openPanel();
    const x = await screen.findByRole('button', { name: 'Close' });

    expect(x).toHaveAttribute('data-size', 'large');
    expect(field().parentElement).not.toContainElement(x);

    await userEvent.click(x);

    await expectClosedOn(panel, trigger);
  });

  it('should keep the term and the focus when the layout changes', async () => {
    renderSearch();
    await openPanel();
    await userEvent.type(field(), 'silo');

    setLayout('phone');

    await waitFor(() => expect(closeX()).toBeInTheDocument());
    expect(field()).toHaveValue('silo');
    expect(field()).toHaveFocus();
  });
});
