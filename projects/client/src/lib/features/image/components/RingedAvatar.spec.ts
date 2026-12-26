import { avatarImage } from '$test/beds/media/avatarImage.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import RingedAvatar from './RingedAvatar.svelte';

const SRC = 'https://walter-r2.trakt.tv/images/users/1/avatar.webp';

describe('component: RingedAvatar', () => {
  it.each([
    { tier: 'vip', isVip: true },
    { tier: 'regular', isVip: false },
  ])('should ring the avatar in the $tier tier', ({ tier, isVip }) => {
    const { container } = render(RingedAvatar, { props: { src: SRC, isVip } });

    expect(avatarImage(container)).toHaveAttribute('src', SRC);
    expect(avatarImage(container)?.closest('[data-tier]'))
      .toHaveAttribute('data-tier', tier);
  });

  it('should ring the Placeholder of someone with no picture', () => {
    const { container } = render(RingedAvatar, {
      props: { src: undefined, isVip: false },
    });

    expect(avatarImage(container)).toBeNull();
    expect(container.querySelector('[data-tier="regular"] img.placeholder'))
      .toBeInTheDocument();
  });
});
