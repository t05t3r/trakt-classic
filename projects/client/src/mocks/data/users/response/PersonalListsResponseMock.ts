import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { SiloListsResponseMock } from '$mocks/data/summary/shows/silo/response/SiloListsResponseMock.ts';
import type { ListResponse } from '@trakt/api';

const { images, ...SILO_LIST } = assertDefined(SiloListsResponseMock.at(0));

export const PersonalListsResponseMock: ListResponse[] = [
  {
    ...SILO_LIST,
    'name': 'My personal list',
    'description': 'I made this',
    'total_runtime': 900,
    'ids': {
      'trakt': 5678,
      'slug': 'my-personal-list',
    },
  },
];
