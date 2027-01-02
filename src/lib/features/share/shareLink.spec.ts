import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { stubClipboard } from '$test/beds/environment/stubClipboard.ts';
import { toastTexts } from '$test/beds/feedback/toastTexts.ts';
import { toastTone } from '$test/beds/feedback/toastTone.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { shareLink } from './shareLink.ts';

const share = async () => {
  // Renders the region the toasts show in.
  await renderStore(() => undefined);
  await shareLink(OFFICIAL_LIST_PAGE_PATH);
};

describe('util: shareLink', () => {
  it('should say the link was copied, in the success tone', async () => {
    stubClipboard();

    await share();

    await waitFor(() =>
      expect(toastTexts()).toEqual(['Link copied to your clipboard!'])
    );
    expect(toastTexts(toastTone)).toEqual(['success']);
  });

  it.each(['refused', 'missing'] as const)(
    'should say the link was not copied, in the error tone, when the clipboard is %s',
    async (state) => {
      stubClipboard(state);

      await share();

      await waitFor(() =>
        expect(toastTexts()).toEqual(["Couldn't copy the link."])
      );
      expect(toastTexts(toastTone)).toEqual(['error']);
    },
  );
});
