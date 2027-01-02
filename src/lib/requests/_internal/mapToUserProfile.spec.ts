import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { UserProfileHarryResponseMock } from '$mocks/data/users/response/UserProfileHarryResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToUserProfile } from './mapToUserProfile.ts';

describe('mapToUserProfile', () => {
  it('should map a profile', () => {
    expect(mapToUserProfile(UserProfileHarryResponseMock)).toEqual(
      UserProfileHarryMappedMock,
    );
  });

  it.each([
    { vip: true, vip_ep: false, isVip: true },
    { vip: false, vip_ep: true, isVip: true },
    { vip: true, vip_ep: true, isVip: true },
    { vip: false, vip_ep: false, isVip: false },
  ])(
    'should read vip $vip and vip_ep $vip_ep as VIP $isVip',
    ({ vip, vip_ep, isVip }) => {
      const mapped = mapToUserProfile({
        ...UserProfileHarryResponseMock,
        vip,
        vip_ep,
      });

      expect(mapped.isVip).toBe(isVip);
    },
  );
});
