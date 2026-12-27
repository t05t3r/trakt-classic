import type { MediaComment } from '../models/MediaComment.ts';
import { CommentFieldsSchema, mapToMediaComment } from './mapToMediaComment.ts';

// Parsed, since a write Trakt has accepted can still come back with no comment to read.
export function mapToWrittenComment(
  { body }: { body: unknown },
): MediaComment {
  return mapToMediaComment(CommentFieldsSchema.parse(body));
}
