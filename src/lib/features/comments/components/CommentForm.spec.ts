import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { COMMENT_DRAFT } from '#mocks/data/comments/COMMENT_DRAFT.ts';
import { COMMENT_URL } from '#mocks/data/comments/COMMENT_URL.ts';
import { COMMENTS_URL } from '#mocks/data/comments/COMMENTS_URL.ts';
import { REPLIED_COMMENT_ID } from '#mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_REPLIES_URL } from '#mocks/data/comments/REPLIED_COMMENT_REPLIES_URL.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { answerNewComment } from '#test/beds/comments/answerNewComment.ts';
import CommentFormHost from '#test/beds/comments/CommentFormHost.svelte';
import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { sendComment } from '#test/beds/comments/sendComment.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { answerDialog } from '#test/beds/dialogs/answerDialog.ts';
import { avatarImage } from '#test/beds/media/avatarImage.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { holdPost } from '#test/beds/request/holdPost.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { recordWrites } from '#test/beds/request/recordWrites.ts';
import { loadedRichTextEditor } from '#test/beds/rich-text/loadedRichTextEditor.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import type { Editor } from '@tiptap/core';
import { describe, expect, it, vi } from 'vitest';
import type { CommentFormProps } from './_internal/CommentFormProps.ts';

const HINT =
  'Write at least 5 words, keep it respectful, and mark anything that spoils the story.';
const NEW_ID = 9;

const POST: CommentFormProps['target'] = {
  kind: 'post',
  title: HERETIC_ADDRESS,
  mediaId: 7,
};

const GIF_HINT = 'Keep it respectful, and mark anything that spoils the story.';
const GIF_URL = 'https://static.klipy.com/heretic.gif';
const OWN_TEXT = 'A slow and _clever_ little film';

const replied = mediaComment({ id: 3 });
// A reply to a reply, whose top comment is another.
const REPLY = {
  kind: 'reply',
  comment: replied,
  top: { id: REPLIED_COMMENT_ID, replyCount: 2 },
} satisfies CommentFormProps['target'];

const toEdit = (
  comment: Partial<MediaComment> = {},
): CommentFormProps['target'] => ({
  kind: 'edit',
  comment: {
    ...mediaComment({ id: REPLIED_COMMENT_ID, variant: 'own' }),
    comment: OWN_TEXT,
    ...comment,
  },
});

const button = (name: string) => screen.getByRole('button', { name });
const form = () => screen.queryByRole('form');
// As a script or an extension may, past a blocked button.
const requestSubmit = () =>
  assertDefined(form()?.closest('form')).requestSubmit();
const press = (name: string) => userEvent.click(button(name));

const waitForAnswering = (name: string) => waitForEnabled(button(name));
const expectBlocked = (name: string) =>
  waitFor(() => expect(button(name)).toHaveAttribute('aria-disabled', 'true'));

const recordEdits = () => recordBodies(COMMENT_URL, { method: 'put' });

const answerNew = answerNewComment({ id: NEW_ID });

// The form as its opener leaves it, its field loaded.
async function openForm(target: CommentFormProps['target'] = POST) {
  const onsent = vi.fn();
  const { container, userLoaded } = renderComponent(CommentFormHost, {
    props: { target, onsent },
  });
  await userLoaded;
  await press('Open the form');
  const editor = await loadedRichTextEditor();

  return {
    container,
    onsent,
    editor,
    write: (text: string) => editor.commands.insertContent(text),
  };
}

describe('component: CommentForm', () => {
  describe('for a new comment', () => {
    it('should be named by its title, its field described by the hint', async () => {
      const { container } = await openForm();

      expect(form()).toHaveAccessibleName('Add your comment');
      expect(screen.getByRole('heading', { level: 3 }))
        .toHaveTextContent('Add your comment');
      const field = screen.getByRole('textbox', { name: 'Your comment' });
      expect(field).toHaveAccessibleDescription(HINT);
      expect(field).toHaveTextContent('');
      await waitFor(() =>
        expect(avatarImage(container)).toHaveAttribute(
          'src',
          expect.stringContaining('users/41152/'),
        )
      );
    });

    it('should post five words and close, naming the new card', async () => {
      const bodies = recordBodies(COMMENTS_URL, { answer: answerNew });
      const { write, onsent } = await openForm();

      write(COMMENT_DRAFT);
      await sendComment();

      await waitFor(() => expect(form()).toBeNull());
      expect(bodies).toEqual([
        {
          comment: COMMENT_DRAFT,
          spoiler: false,
          movie: { ids: { trakt: 7 } },
        },
      ]);
      expect(screen.getByText(`Card ${NEW_ID} is new`)).toBeInTheDocument();
      expect(onsent).toHaveBeenCalledOnce();
    });
  });

  describe('for a reply', () => {
    it('should be named after the author on its card, and open with their mention', async () => {
      const { container, editor } = await openForm(REPLY);

      expect(form()).toHaveAccessibleName('Reply to User 3');
      expect(screen.getByRole('heading', { level: 4 }))
        .toHaveTextContent('Reply to User 3');
      const field = screen.getByRole('textbox', { name: 'Your reply' });
      expect(field).toHaveAccessibleDescription(HINT);
      expect(editor.getText()).toBe('@user-3 ');
      expect(avatarImage(container)).toBeInTheDocument();
    });

    it("should count the mention as one word, and go to its thread's top comment", async () => {
      const bodies = recordBodies(REPLIED_COMMENT_REPLIES_URL, {
        answer: answerNew,
      });
      const { write } = await openForm(REPLY);

      write('you are so');
      await waitNegativeClaim();
      expect(button('Post')).toHaveAttribute('aria-disabled', 'true');
      write(' right');
      await sendComment();

      await waitFor(() => expect(form()).toBeNull());
      expect(bodies).toEqual([
        { comment: '@user-3 you are so right', spoiler: false },
      ]);
      expect(screen.getByText(`Card ${NEW_ID} is new`)).toBeInTheDocument();
    });

    it('should open empty for a deleted author', async () => {
      const user = { ...replied.user, isDeleted: true };
      const { editor } = await openForm({
        ...REPLY,
        comment: { ...replied, user },
      });

      expect(form()).toHaveAccessibleName(
        'Reply to Deleted user',
      );
      expect(editor.getText()).toBe('');
    });
  });

  describe('for an edit', () => {
    it("should open with the comment's own text and mark, and no avatar", async () => {
      const { container, editor } = await openForm(toEdit({ isSpoiler: true }));

      expect(form()).toHaveAccessibleName('Edit your comment');
      expect(screen.getByRole('heading', { level: 4 }))
        .toHaveTextContent('Edit your comment');
      expect(screen.getByRole('textbox', { name: 'Your comment' }))
        .toHaveAccessibleDescription(HINT);
      expect(editor.getText()).toBe('A slow and clever little film');
      expect(button('Spoilers')).toHaveAttribute('aria-pressed', 'true');
      expect(avatarImage(container)).toBeNull();
      expect(screen.queryByRole('button', { name: 'Post' })).toBeNull();
    });

    it('should answer Save only while the text shows something else', async () => {
      const { editor } = await openForm(toEdit());
      expect(button('Save')).toHaveAttribute('aria-disabled', 'true');

      editor.commands.insertContent(' indeed');
      await waitForAnswering('Save');
      editor.commands.undo();

      await expectBlocked('Save');
    });

    it('should not count a press on Markdown as a change', async () => {
      await openForm(toEdit());

      await press('Markdown');
      await press('Markdown');
      await waitNegativeClaim();

      expect(button('Save')).toHaveAttribute('aria-disabled', 'true');
    });

    it('should keep Save blocked over fewer than five words', async () => {
      const { editor } = await openForm(toEdit());

      editor.commands.setContent('Only four words here', { emitUpdate: true });
      await screen.findByText('4/5');

      expect(button('Save')).toHaveAttribute('aria-disabled', 'true');
    });

    it('should save a changed mark with the text as it was, and give the focus back', async () => {
      const bodies = recordEdits();
      const { onsent } = await openForm(toEdit());

      await press('Spoilers');
      await press('Save');

      await waitFor(() => expect(form()).toBeNull());
      expect(bodies).toEqual([{ comment: OWN_TEXT, spoiler: true }]);
      expect(onsent).toHaveBeenCalledOnce();
      await waitFor(() => expect(button('Open the form')).toHaveFocus());
      expect(screen.queryByText(/is new$/)).toBeNull();
    });

    it('should keep the GIF and ask for no words beside it', async () => {
      const bodies = recordEdits();
      const { container, editor } = await openForm(
        toEdit({ gif: GIF_URL, comment: 'Ha!' }),
      );
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription(GIF_HINT);
      expect(container.querySelector(`img[src="${GIF_URL}"]`))
        .toBeInTheDocument();
      expect(container).not.toHaveTextContent(/\d words/);
      expect(button('Save')).toHaveAttribute('aria-disabled', 'true');

      editor.commands.clearContent(true);
      await sendComment('Save');

      await waitFor(() =>
        expect(bodies).toEqual([
          { comment: '', spoiler: false, gif: { url: GIF_URL } },
        ])
      );
    });
  });

  describe('sending', () => {
    it('should refuse every control and keep the text and the focus, then close', async () => {
      const post = holdPost(COMMENTS_URL);
      const { write } = await openForm();
      write(COMMENT_DRAFT);
      await waitForAnswering('Post');
      const field = screen.getByRole('textbox');
      field.focus();

      await userEvent.keyboard('{Control>}{Enter}{/Control}');
      await post.requested;

      await waitFor(() =>
        expect(field).toHaveAttribute('aria-readonly', 'true')
      );
      expect(field).toHaveFocus();
      expect(field).toHaveTextContent(COMMENT_DRAFT);
      expect(button('Post')).toHaveAttribute('aria-busy', 'true');
      for (const name of ['Bold', 'Markdown', 'Spoilers', 'Cancel']) {
        expect(button(name)).toHaveAttribute('aria-disabled', 'true');
      }

      post.release();
      await waitFor(() => expect(form()).toBeNull());
    });

    it('should send once, whatever asks again', async () => {
      const post = holdPost(COMMENTS_URL);
      const { write } = await openForm();
      write(COMMENT_DRAFT);

      await sendComment();
      await post.requested;
      requestSubmit();
      post.release();
      await waitFor(() => expect(form()).toBeNull());
      await waitNegativeClaim();

      expect(post.bodies).toHaveLength(1);
    });

    it('should ask nothing when it is left, and close no form opened since', async () => {
      const post = holdPost(COMMENTS_URL);
      const { write, onsent } = await openForm();
      write(COMMENT_DRAFT);
      await sendComment();
      await post.requested;

      await press('Open the form');
      expect(form()).toBeNull();
      await press('Open the form');
      post.release();
      await waitNegativeClaim();

      expect(form()).toBeInTheDocument();
      expect(onsent).not.toHaveBeenCalled();
    });

    it.each([
      {
        name: 'a post of too few words',
        status: 422,
        target: POST,
        url: COMMENTS_URL,
        line: 'Comments need at least 5 words.',
      },
      {
        name: 'a reply to a comment that has gone',
        status: 404,
        target: REPLY,
        url: REPLIED_COMMENT_REPLIES_URL,
        line: 'This comment is no longer there.',
      },
    ])(
      'should say in the form why Trakt refused $name, and keep the text and the focus',
      async ({ status, target, url, line }) => {
        const bodies = recordBodies(url, { status });
        const { write } = await openForm(target);
        write(COMMENT_DRAFT);
        await waitForAnswering('Post');
        const field = screen.getByRole('textbox');
        field.focus();

        await userEvent.keyboard('{Control>}{Enter}{/Control}');

        expect(await screen.findByRole('alert')).toHaveTextContent(line);
        expect(field).toHaveFocus();
        expect(field).toHaveTextContent(COMMENT_DRAFT);
        expect(field).toHaveAttribute('aria-readonly', 'false');
        await press('Post');
        await waitFor(() => expect(bodies).toHaveLength(2));
      },
    );
  });

  describe('keys', () => {
    it.each(['Control', 'Meta'])(
      'should send by %s with Enter, from the formatted text and from its source',
      async (key) => {
        const bodies = recordBodies(COMMENTS_URL, { status: 422 });
        const { write } = await openForm();
        write(COMMENT_DRAFT);
        await waitForAnswering('Post');
        const send = `{${key}>}{Enter}{/${key}}`;

        screen.getByRole('textbox').focus();
        await userEvent.keyboard(send);
        await waitFor(() => expect(bodies).toHaveLength(1));
        await screen.findByRole('alert');
        await press('Markdown');
        screen.getByRole('textbox').focus();
        await userEvent.keyboard(send);

        await waitFor(() => expect(bodies).toHaveLength(2));
        expect(bodies.at(1)).toEqual(bodies.at(0));
        expect(bodies.at(0)).toMatchObject({ comment: COMMENT_DRAFT });
      },
    );

    it('should leave the key to a button with the focus', async () => {
      const writes = recordWrites();
      const { write } = await openForm();
      write(COMMENT_DRAFT);
      await waitForAnswering('Post');

      button('Spoilers').focus();
      await userEvent.keyboard('{Control>}{Enter}{/Control}');
      await waitNegativeClaim();

      expect(writes).toEqual([]);
    });

    it('should send nothing under five words, however it is asked', async () => {
      const writes = recordWrites();
      const { write, editor } = await openForm();
      write('Only four words here');
      await screen.findByText('4/5');

      screen.getByRole('textbox').focus();
      await userEvent.keyboard('{Control>}{Enter}{/Control}');
      requestSubmit();
      await waitNegativeClaim();

      expect(writes).toEqual([]);
      expect(editor.getText()).toBe('Only four words here');
    });
  });

  describe('a draft', () => {
    it('should be asked about before Cancel drops it', async () => {
      const { write } = await openForm(REPLY);
      write('no');

      await press('Cancel');
      await answerDialog('Discard your changes?', 'Keep writing');
      expect(screen.getByRole('textbox')).toHaveTextContent('@user-3 no');
      await press('Cancel');
      await answerDialog('Discard your changes?', 'Discard');

      expect(form()).toBeNull();
      await waitFor(() => expect(button('Open the form')).toHaveFocus());
    });

    it.each([
      {
        name: 'a reply that holds only its mention',
        target: REPLY,
        change: () => Promise.resolve(),
      },
      {
        name: 'an edit that changed only Spoilers',
        target: toEdit(),
        change: () => press('Spoilers'),
      },
      {
        name: 'an edit that emptied the text',
        target: toEdit(),
        change: (editor: Editor) =>
          Promise.resolve(editor.commands.clearContent(true)),
      },
    ])('should not be made by $name', async ({ target, change }) => {
      const { editor } = await openForm(target);
      await change(editor);

      await press('Cancel');

      await waitFor(() => expect(form()).toBeNull());
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });
});
