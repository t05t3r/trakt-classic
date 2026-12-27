import { api, type ApiParams } from '$lib/requests/api.ts';
import type { CommentReportRequest } from '@trakt/api';

type ReportCommentParams = {
  id: number;
  body: CommentReportRequest;
} & ApiParams;

export function reportCommentRequest({
  fetch,
  id,
  body,
  onResponse,
  signal,
}: ReportCommentParams): Promise<void> {
  return api({ fetch, onResponse, signal })
    .comments
    .report({ params: { id: `${id}` }, body })
    .then(() => undefined);
}
