import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { mapToTitleEntry } from '$lib/requests/_internal/mapToTitleEntry.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { TargetMediaTypeSchema } from '$lib/requests/models/TargetMediaType.ts';
import { TitleEntrySchema } from '$lib/requests/models/TitleEntry.ts';
import { time } from '$lib/utils/timing/time.ts';

type CommentItemParams = { id: number } & ApiParams;

const commentItemRequest = ({ fetch, id }: CommentItemParams) =>
  api({ fetch })
    .comments
    .item({
      params: { id: `${id}` },
      query: { extended: 'images' },
    });

export const commentItemQuery = defineQuery({
  key: 'commentItem',
  invalidations: [],
  dependencies: (params) => [params.id],
  request: commentItemRequest,
  // A List's comment is on no title.
  mapper: ({ body }) => {
    const { data: type } = TargetMediaTypeSchema.safeParse(body.type);
    return type ? mapToTitleEntry({ ...body, type }) : null;
  },
  schema: TitleEntrySchema.nullable(),
  ttl: time.minutes(30),
});
