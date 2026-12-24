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

    const owner = screen.getByRole('heading', { name: 'by Harry Du Bois VIP' });
    const vip = screen.getByText('VIP');

    expect(owner).toContainElement(vip);
    expect(vip).toHaveClass('owner-vip');
    expect(follows(assertDefined(owner.querySelector('b')), vip)).toBe(true);
  });

  it('should not read VIP for an owner who is not one', () => {
    render(ListOwner, { props: { user: REGULAR } });

    expect(screen.queryByText('VIP')).toBeNull();
  });

  it.each([
    { tier: 'vip', user: VIP },
    { tier: 'regular', user: REGULAR },
  ])('should ring the avatar in the $tier tier', ({ tier, user }) => {
    const { container } = render(ListOwner, { props: { user } });

    expect(avatarImage(container)?.closest('[data-tier]'))
      .toHaveAttribute('data-tier', tier);
  });

  it("should show the owner's avatar, not as a link", () => {
    const { container } = render(ListOwner, { props: { user: REGULAR } });

    const avatar = avatarImage(container);

    expect(avatar).toHaveAttribute('src', REGULAR.avatar.url);
    expect(avatar?.closest('a')).toBeNull();
  });

  it("should link the avatar, named with the owner's display name", () => {
    const { container } = render(ListOwner, {
      props: { user: REGULAR, avatarHref: UrlBuilder.dashboard() },
    });

    const link = screen.getByRole('link', { name: 'Harry Du Bois' });

    expect(link).toHaveAttribute('href', '/dashboard');
    expect(avatarImage(container)?.closest('a')).toBe(link);
  });
});
