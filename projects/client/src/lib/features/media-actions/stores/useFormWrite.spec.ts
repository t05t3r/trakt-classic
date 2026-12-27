import { expireSession } from '$lib/features/auth/sessionExpired.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { toastMessages } from '$test/beds/feedback/toastMessages.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderRemovableStore } from '$test/beds/store/renderRemovableStore.ts';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useFormWrite } from './useFormWrite.ts';

const OWN_WORDS = "You've already reported this.";

const renderForm = () =>
  renderRemovableStore(() => useFormWrite({ 409: () => OWN_WORDS }));

// The answer of a write, held until released.
const holdAnswer = (status: number) =>
  holdResponse(
    ({ onResponse }: { onResponse: (response: Response) => void }) =>
      onResponse(new Response(null, { status })),
  );

describe('store: useFormWrite', () => {
  it('should be sending until the write lands', async () => {
    const { store } = await renderForm();
    const { answer, requested, release } = holdAnswer(201);
    const isSending = collectStates(store.isSending);

    const sent = store.send(answer);
    await requested;
    expect(isSending).toEqual([false, true]);

    release();
    expect(await sent).toEqual({ landed: true, isMounted: true });
    expect(isSending).toEqual([false, true, false]);
    expect(await firstValueFrom(store.failure)).toBeUndefined();
  });

  it('should give the answer of a write that lands', async () => {
    const { store } = await renderForm();

    expect(
      await store.send(({ onResponse }) => {
        onResponse(new Response(null, { status: 201 }));
        return Promise.resolve('The comment');
      }),
    ).toEqual({ landed: true, isMounted: true, answer: 'The comment' });
  });

  it('should land with no answer when an accepted one cannot be read', async () => {
    const { store } = await renderForm();

    expect(
      await store.send(({ onResponse }) => {
        onResponse(new Response(null, { status: 201 }));
        return Promise.reject(new Error('No comment'));
      }),
    ).toEqual({ landed: true, isMounted: true, answer: undefined });
    expect(await firstValueFrom(store.failure)).toBeUndefined();
  });

  it.each([
    { name: 'its own words for a status', status: 409, words: OWN_WORDS },
    {
      name: "the app's words for any other",
      status: 500,
      words: FAILED_WRITE_TOAST,
    },
  ])(
    'should give a mounted caller $name, with no toast',
    async ({ status, words }) => {
      const { store } = await renderForm();
      const { answer, release } = holdAnswer(status);
      release();

      expect(await store.send(answer)).toEqual({
        landed: false,
        isMounted: true,
      });
      expect(await firstValueFrom(store.failure)).toBe(words);
      expect(await firstValueFrom(store.isSending)).toBe(false);
      expect(await toastMessages()).toEqual([]);
    },
  );

  it('should drop the failure on the next try', async () => {
    const { store } = await renderForm();
    const refused = holdAnswer(409);
    refused.release();
    await store.send(refused.answer);
    const failure = collectStates(store.failure);

    const retried = store.send(holdAnswer(201).answer);

    expect(failure).toEqual([OWN_WORDS, undefined]);
    expireSession();
    await retried;
  });

  it('should toast the failure of a write whose caller has left', async () => {
    const { store, remove } = await renderForm();
    const { answer, requested, release } = holdAnswer(409);
    const sent = store.send(answer);
    await requested;

    await remove();
    release();

    expect(await sent).toEqual({ landed: false, isMounted: false });
    expect(await toastMessages()).toEqual([OWN_WORDS]);
  });

  it('should tell a write that landed after its caller left', async () => {
    const { store, remove } = await renderForm();
    const { answer, requested, release } = holdAnswer(201);
    const sent = store.send(answer);
    await requested;

    await remove();
    release();

    expect(await sent).toEqual({ landed: true, isMounted: false });
    expect(await toastMessages()).toEqual([]);
  });

  it.each([{ name: 'mounted', leaves: false }, { name: 'gone', leaves: true }])(
    'should say nothing after an expired Session, its caller $name',
    async ({ leaves }) => {
      const { store, remove } = await renderForm();
      const { answer, requested, release } = holdAnswer(401);
      const sent = store.send(answer);
      await requested;
      if (leaves) await remove();

      expireSession();
      release();

      expect(await sent).toEqual({ landed: false, isMounted: !leaves });
      expect(await firstValueFrom(store.failure)).toBeUndefined();
      expect(await toastMessages()).toEqual([]);
    },
  );
});
