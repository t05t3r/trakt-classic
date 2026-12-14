import { OAuthTokenResponseMock } from '$mocks/data/auth/response/OAuthTokenResponseMock.ts';
import { HttpResponse } from 'msw';

export function answerOAuthToken() {
  return HttpResponse.json(OAuthTokenResponseMock);
}
