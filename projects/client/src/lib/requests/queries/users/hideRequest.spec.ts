import { showIdsBody } from '$mocks/data/sync/showIdsBody.ts';
import { DROP_URL } from '$mocks/data/users/DROP_URL.ts';
import { HIDE_PROGRESS_URL } from '$mocks/data/users/HIDE_PROGRESS_URL.ts';
import { RESTORE_URL } from '$mocks/data/users/RESTORE_URL.ts';
import { UNHIDE_PROGRESS_URL } from '$mocks/data/users/UNHIDE_PROGRESS_URL.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { recordBodies } from '$test/beds/request/recordBodies.ts';
import { describe, expect, it } from 'vitest';
import { hideRequest } from './hideRequest.ts';

describeWriteRequest({
  name: 'hideRequest',
  request: (options) =>
    hideRequest({
      section: 'dropped',
      mode: 'add',
      body: showIdsBody(1),
      ...options,
    }),
  status: 201,
});

describe('hideRequest', () => {
  it.each(
    [
      { section: 'dropped', mode: 'add', url: DROP_URL },
      { section: 'dropped', mode: 'remove', url: RESTORE_URL },
      { section: 'progress_watched', mode: 'add', url: HIDE_PROGRESS_URL },
      {
        section: 'progress_watched',
        mode: 'remove',
        url: UNHIDE_PROGRESS_URL,
      },
    ] as const,
  )('should $mode the items in the $section section', async ({
    section,
    mode,
    url,
  }) => {
    const bodies = recordBodies(url);

    await hideRequest({ section, mode, body: showIdsBody(1) });

    expect(bodies).toEqual([showIdsBody(1)]);
  });
});
