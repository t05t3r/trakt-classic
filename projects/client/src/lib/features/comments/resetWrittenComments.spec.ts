import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { writtenComments } from './_internal/writtenComments.ts';
import { resetWrittenComments } from './resetWrittenComments.ts';

const COMMENT = mediaComment({ id: 1 });
const EDIT = { ...COMMENT, comment: 'Again.' };

const readWritten = async () => {
  const overTitle = await firstValueFrom(
    writtenComments.overTitle$(HERETIC_ADDRESS),
  );
  const overReplies = await firstValueFrom(writtenComments.overReplies$(1));
  const latestOf = await firstValueFrom(writtenComments.latestOf$);
  const isEditSending = await firstValueFrom(writtenComments.isEditSending$);

  return [
    overTitle(0).first,
    overReplies(0).last,
    latestOf(COMMENT),
    isEditSending(1),
  ];
};

describe('resetWrittenComments', () => {
  it('should forget each new comment, reply and edit, one on its way too', async () => {
    writtenComments.addPost(HERETIC_ADDRESS, COMMENT);
    writtenComments.addReply(1, COMMENT);
    writtenComments.addEdit(EDIT);
    void writtenComments.whileEditSends(1, () => new Promise(() => {}));
    expect(await readWritten()).toEqual([[COMMENT], [COMMENT], EDIT, true]);

    resetWrittenComments();

    expect(await readWritten()).toEqual([[], [], COMMENT, false]);
  });
});
