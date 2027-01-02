import { SIGNED_IN_ALIAS } from '#lib/utils/url/SIGNED_IN_ALIAS.ts';
import { MOVIE_IDS_BODY } from '#mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '#test/beds/request/describeWriteRequest.ts';
import { addToListRequest } from './addToListRequest.ts';

describeWriteRequest({
  name: 'addToListRequest',
  request: (options) =>
    addToListRequest({
      body: MOVIE_IDS_BODY,
      userId: SIGNED_IN_ALIAS,
      listId: 7,
      ...options,
    }),
  status: 201,
});
