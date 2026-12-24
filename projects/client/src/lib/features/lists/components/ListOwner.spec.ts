import { avatarImage } from '$test/beds/media/avatarImage.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import ListOwner from './ListOwner.svelte';

const VIP = PERSONAL_MEDIA_LIST.user;
const REGULAR = { ...VIP, isVip: false };

describe('component: ListOwner', () => {
  it("should show the owner in a heading, after the owner's avatar", () => {
    const { container } = render(ListOwner, { props: { user: REGULAR } });

    const owner = screen.getByRole('heading', { name: 'by Harry Du Bois' });

    expect(owner.querySelector('b')).toHaveTextContent(/^Harry Du Bois$/);
    expect(follows(assertDefined(avatarImage(container)), owner)).toBe(true);
  });

  it("should read VIP after a VIP owner's name, hidden from view", () => {
    render(ListOwner, { props: { user: VIP } });

    expect(screen.getByRole('heading', { name: 'by Harry Du Bois VIP' }))
      .toContainElement(screen.getByText('VIP'));
    expect(screen.getByText('VIP')).toHaveClass('owner-vip');
  });

  it("should link the avatar, named with the owner's display name", () => {
    const { container } = render(ListOwner, {
      props: { user: REGULAR, avatarHref: UrlBuilder.dashboard() },
    });

    expect(avatarImage(container)?.closest('a'))
      .toBe(screen.getByRole('link', { name: 'Harry Du Bois' }));
  });
});
