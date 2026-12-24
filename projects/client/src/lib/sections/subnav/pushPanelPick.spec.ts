import { HISTORY_PATH } from '$mocks/data/users/HISTORY_PATH.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import SubnavToolbarHost from '$test/beds/subnav/SubnavToolbarHost.svelte';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import { pushPanelPick } from './pushPanelPick.ts';

const PATH = `${HISTORY_PATH}/movies` as const;

const pick = (
  { isLanded = true, root = document.body }: {
    isLanded?: boolean;
    root?: HTMLElement | null;
  } = {},
) => pushPanelPick({ path: PATH, isLanded: () => isLanded, root: () => root });

describe('util: pushPanelPick', () => {
  beforeEach(() => {
    openAt(`${HISTORY_PATH}?genres=drama&page=2`);
    render(SubnavToolbarHost);
  });

  it('should push the path with the current search, the page dropped', async () => {
    await pick();

    expect(lastPush()).toBe(`${PATH}?genres=drama`);
  });

  it("should give a dropped focus to the toolbar's first panel control once the pick lands", async () => {
    await pick();

    expect(screen.getByRole('button', { name: 'Options' })).toHaveFocus();
  });

  it('should leave the focus alone when another navigation overtook the pick', async () => {
    await pick({ isLanded: false });

    expect(document.body).toHaveFocus();
  });

  it('should leave the focus where the user moved it', async () => {
    const outside = mountElement('button');
    outside.focus();

    await pick();

    expect(outside).toHaveFocus();
  });

  it('should leave the focus alone when the landed page has no root', async () => {
    await pick({ root: null });

    expect(document.body).toHaveFocus();
  });
});
