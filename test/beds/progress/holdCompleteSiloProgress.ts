import { SILO_PROGRESS_URL } from '$mocks/data/shows/SILO_PROGRESS_URL.ts';
import { ShowSiloProgressResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloProgressResponseMock.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { HttpResponse } from 'msw';

// Silo's watched progress with every aired episode watched, held until released.
export const holdCompleteSiloProgress = () =>
  holdRequest({
    method: 'get',
    url: SILO_PROGRESS_URL,
    answer: () =>
      HttpResponse.json({
        ...ShowSiloProgressResponseMock,
        completed: ShowSiloProgressResponseMock.aired,
      }),
  });
