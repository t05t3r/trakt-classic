import { api, type ApiParams } from '#lib/requests/api.ts';

export const requestCollaborationLists = ({ fetch }: ApiParams) =>
  api({ fetch }).users.lists.collaborations({
    params: { id: 'me' },
    query: { extended: 'images' },
  });
