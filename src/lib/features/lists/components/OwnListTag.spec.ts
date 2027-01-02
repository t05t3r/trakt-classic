import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OwnListTag from './OwnListTag.svelte';

async function renderTag(owner: string | Nil) {
  const { userLoaded } = renderComponent(OwnListTag, { props: { owner } });
  await userLoaded;
}

describe('component: OwnListTag', () => {
  it("should tag the viewer's own list Me, in the me colour", async () => {
    await renderTag(ExtendedUserSettingsMappedMock.slug);

    expect(screen.getByText('Me')).toHaveAttribute('data-color', 'me');
  });

  it("should not tag another user's list", async () => {
    await renderTag('kim-kitsuragi');

    expect(screen.queryByText('Me')).toBeNull();
  });

  it('should not tag a list whose owner has no slug', async () => {
    await renderTag(null);

    expect(screen.queryByText('Me')).toBeNull();
  });
});
