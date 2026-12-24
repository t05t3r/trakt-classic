import { stubClipboard } from '$test/beds/environment/stubClipboard.ts';
import { describe, expect, it } from 'vitest';
import { copyToClipboard } from './copyToClipboard.ts';

describe('util: copyToClipboard', () => {
  it('should write the text to the clipboard', async () => {
    const written = stubClipboard();

    await copyToClipboard('http://localhost/users/harry_du_bois/lists/silos');

    expect(written).toEqual([
      'http://localhost/users/harry_du_bois/lists/silos',
    ]);
  });

  it('should reject when the browser has no clipboard', async () => {
    stubClipboard('missing');

    await expect(copyToClipboard('text')).rejects.toThrow();
  });

  it('should reject when the browser refuses the write', async () => {
    stubClipboard('refused');

    await expect(copyToClipboard('text')).rejects.toThrow();
  });
});
