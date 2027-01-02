import { toTitlePath } from '#lib/requests/toTitlePath.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';
import { BehaviorSubject, map, type Observable } from 'rxjs';

type Comments = ReadonlyArray<MediaComment>;

type Written = Readonly<{
  // The newest first, each with the moment it was known to be on Trakt.
  posts: ReadonlyArray<
    Readonly<{ path: string; comment: MediaComment; knownAt: number }>
  >;
  replies: ReadonlyArray<Readonly<{ parentId: number; comment: MediaComment }>>;
  edits: ReadonlyMap<number, MediaComment>;
}>;

// What stands before and after the comments of a read.
export type WrittenOver = Readonly<{ first: Comments; last: Comments }>;
// By the moment the read was asked for.
export type WrittenOverRead = (askedAt: number) => WrittenOver;

const NONE: Written = { posts: [], replies: [], edits: new Map() };

// Module state, so what the viewer wrote shows wherever its comments are read.
const written = new BehaviorSubject<Written>(NONE);
// The comments an edit of which is on its way.
const sendingEdits = new BehaviorSubject<ReadonlySet<number>>(new Set());

function addPost(title: TitleAddress, comment: MediaComment): void {
  const post = {
    path: toTitlePath(title),
    comment,
    knownAt: performance.now(),
  };
  written.next({ ...written.value, posts: [post, ...written.value.posts] });
}

function addReply(parentId: number, comment: MediaComment): void {
  const { replies } = written.value;
  written.next({
    ...written.value,
    replies: [...replies, { parentId, comment }],
  });
}

function addEdit(comment: MediaComment): void {
  const edits = new Map(written.value.edits).set(comment.id, comment);
  written.next({ ...written.value, edits });
}

async function whileEditSends<T>(
  id: number,
  send: () => Promise<T>,
): Promise<T> {
  sendingEdits.next(new Set(sendingEdits.value).add(id));
  try {
    return await send();
  } finally {
    const others = [...sendingEdits.value].filter((other) => other !== id);
    sendingEdits.next(new Set(others));
  }
}

// A read asked for since a post was known gives its own order, with or without it.
function overTitle$(title: TitleAddress): Observable<WrittenOverRead> {
  const path = toTitlePath(title);

  return written.pipe(
    map(({ posts }) => (askedAt) => ({
      first: posts
        .filter((post) => post.path === path && askedAt < post.knownAt)
        .map(({ comment }) => comment),
      last: [],
    })),
  );
}

function overReplies$(id: number): Observable<WrittenOverRead> {
  return written.pipe(
    map(({ replies }) => () => ({
      first: [],
      last: replies
        .filter(({ parentId }) => parentId === id)
        .map(({ comment }) => comment),
    })),
  );
}

// An edit changes no count and no author, and its answer may leave out the
// reactions and the avatar, so those stay the read's.
function toLatest(read: MediaComment, edit: MediaComment | undefined) {
  if (!edit || edit.updatedAt < read.updatedAt) return read;

  const { replyCount, reactions, user } = read;
  return { ...edit, replyCount, reactions, user };
}

const latestOf$: Observable<(read: MediaComment) => MediaComment> = written
  .pipe(map(({ edits }) => (read) => toLatest(read, edits.get(read.id))));

const isEditSending$: Observable<(id: number) => boolean> = sendingEdits.pipe(
  map((ids) => (id) => ids.has(id)),
);

function reset(): void {
  written.next(NONE);
  sendingEdits.next(new Set());
}

export const writtenComments = {
  addPost,
  addReply,
  addEdit,
  whileEditSends,
  overTitle$,
  overReplies$,
  latestOf$,
  isEditSending$,
  reset,
};
