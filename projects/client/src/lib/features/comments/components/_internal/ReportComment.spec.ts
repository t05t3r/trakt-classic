import { COMMENT_REPORT_URL } from '$mocks/data/comments/COMMENT_REPORT_URL.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { toastMessages } from '$test/beds/feedback/toastMessages.ts';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { holdPost } from '$test/beds/request/holdPost.ts';
import { recordBodies } from '$test/beds/request/recordBodies.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { bodyUnlocked } from '$test/beds/scroll-lock/bodyUnlocked.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ReportComment from './ReportComment.svelte';

const NOTE = "If you've already seen this item, spoilers won't be hidden.";

const flag = () => screen.getByRole('button', { name: 'Report' });
const queryDialog = () =>
  screen.queryByRole('dialog', { name: 'Report comment' });
const dialogButton = (name: string) =>
  within(screen.getByRole('dialog', { name: 'Report comment' }))
    .getByRole('button', { name });
const reason = () => screen.getByRole('button', { name: /^Reason: / });
const message = () => screen.getByRole('textbox', { name: 'Message' });

const openReport = () => openDialogByClick('Report', 'Report comment');

async function renderReport() {
  renderComponent(ReportComment, { props: { id: 7 } });
  return await openReport();
}

async function pickReason(name: string) {
  await openMenuByClick(reason().getAttribute('aria-label') ?? '', 'Reason');
  await pickMenuRadio(name);
}

// A report ready to send, sent.
async function sendSpam(text = 'The same link again.') {
  await pickReason('Spam');
  await userEvent.type(message(), text);
  await userEvent.click(dialogButton('Send'));
}

async function dialogLeft() {
  await waitFor(() => expect(queryDialog()).toBeNull());
  await bodyUnlocked();
}

beforeEach(() => {
  stubClientRects();
});

describe('component: ReportComment', () => {
  it('should open a dialog that asks for a reason and a message, with Send blocked', async () => {
    const dialog = await renderReport();

    expect(reason()).toHaveAccessibleName('Reason: Select a reason');
    expect(reason()).toHaveTextContent('Select a reason');
    expect(message()).toHaveAttribute(
      'placeholder',
      'Provide details about this report',
    );
    expect(message()).not.toHaveAttribute('aria-describedby');
    expect(within(dialog).getByRole('button', { name: 'Cancel' }))
      .toBeInTheDocument();
    expect(dialogButton('Send')).toHaveAttribute('aria-disabled', 'true');
  });

  it('should offer the nine reasons, in order', async () => {
    await renderReport();

    const menu = await openMenuByClick('Reason: Select a reason', 'Reason');

    expect(menu).toHaveAttribute('data-trigger-wide');
    expect(readMenuRows('menuitemradio', menu)).toEqual([
      'Spoilers',
      'Not English',
      'Abusive',
      'Spam',
      'Bigotry',
      'Political attack',
      'Off-topic',
      'Duplicate',
      'Other',
    ]);
  });

  it.each([
    { name: 'Spoilers', sent: 'spoilers' },
    { name: 'Not English', sent: 'language' },
    { name: 'Abusive', sent: 'abusive' },
    { name: 'Spam', sent: 'spam' },
    { name: 'Bigotry', sent: 'bigotry' },
    { name: 'Political attack', sent: 'political' },
    { name: 'Off-topic', sent: 'offtopic' },
    { name: 'Duplicate', sent: 'duplicate' },
    { name: 'Other', sent: 'other' },
  ])('should send $name as $sent, with its message', async ({ name, sent }) => {
    const bodies = recordBodies(COMMENT_REPORT_URL, { status: 201 });
    const writes = recordWrites();
    await renderReport();

    await pickReason(name);
    expect(reason()).toHaveAccessibleName(`Reason: ${name}`);
    await userEvent.type(message(), ' See the end. ');
    await userEvent.click(dialogButton('Send'));

    await waitFor(() =>
      expect(bodies).toEqual([{ reason: sent, message: 'See the end.' }])
    );
    expect(writes).toEqual(['POST /comments/7/report']);
  });

  it('should take no spaces alone for a message', async () => {
    const writes = recordWrites();
    await renderReport();

    await pickReason('Spam');
    await userEvent.type(message(), '   ');
    await userEvent.click(dialogButton('Send'));
    await waitNegativeClaim();

    expect(dialogButton('Send')).toHaveAttribute('aria-disabled', 'true');
    expect(writes).toEqual([]);

    await userEvent.type(message(), 'x');

    expect(dialogButton('Send')).not.toHaveAttribute('aria-disabled');
  });

  it('should send "Not English" without a message', async () => {
    const bodies = recordBodies(COMMENT_REPORT_URL, { status: 201 });
    await renderReport();

    await pickReason('Not English');
    expect(message()).toHaveAttribute(
      'placeholder',
      'Provide details about this report (optional)',
    );
    await userEvent.click(dialogButton('Send'));

    await waitFor(() => expect(bodies).toEqual([{ reason: 'language' }]));
  });

  it('should note under "Spoilers" alone what the viewer has seen, and describe the message by it', async () => {
    await renderReport();

    await pickReason('Spoilers');
    expect(message()).toHaveAccessibleDescription(NOTE);

    await pickReason('Other');
    expect(message()).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText(NOTE)).toBeNull();
  });

  it('should focus the message after a pick, the picked reason again included', async () => {
    await renderReport();

    await pickReason('Spam');
    await waitFor(() => expect(message()).toHaveFocus());

    await openMenuByClick('Reason: Spam', 'Reason');
    await pickMenuRadio('Spam');

    await waitFor(() => expect(message()).toHaveFocus());
    expect(reason()).toHaveAccessibleName('Reason: Spam');
  });

  it('should close the menu alone on Escape, and focus the reason', async () => {
    await renderReport();
    await openMenuByClick('Reason: Select a reason', 'Reason');

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await waitFor(() => expect(reason()).toHaveFocus());
    expect(queryDialog()).toBeInTheDocument();
  });

  it('should hold its fields while it sends, then close and say so', async () => {
    const held = holdPost(COMMENT_REPORT_URL);
    await renderReport();

    await sendSpam();
    await held.requested;

    expect(reason()).toHaveClass('is-inert');
    expect(reason()).toHaveAttribute('aria-disabled', 'true');
    expect(message()).toHaveAttribute('readonly');
    expect(dialogButton('Send')).toHaveAttribute('aria-busy', 'true');
    expect(dialogButton('Cancel')).not.toHaveAttribute('aria-disabled');
    await userEvent.click(dialogButton('Send'));

    held.release();

    await dialogLeft();
    expect(await toastMessages()).toEqual(['Report sent.']);
    expect(held.bodies).toHaveLength(1);
    await waitFor(() => expect(flag()).toHaveFocus());
  });

  it.each([
    { status: 409, line: "You've already reported this." },
    { status: 500, line: FAILED_WRITE_TOAST },
  ])(
    'should say a $status in a line of the open dialog, and keep the report',
    async ({ status, line }) => {
      holdPost(COMMENT_REPORT_URL, status).release();
      await renderReport();

      await sendSpam('Again.');

      expect(await screen.findByRole('alert')).toHaveTextContent(line);
      expect(message()).toHaveValue('Again.');
      expect(message()).not.toHaveAttribute('readonly');
      expect(reason()).toHaveAccessibleName('Reason: Spam');
      expect(dialogButton('Send')).not.toHaveAttribute('aria-disabled');
      expect(await toastMessages()).toEqual([]);
    },
  );

  it('should drop the line with the next try', async () => {
    holdPost(COMMENT_REPORT_URL, 500).release();
    await renderReport();
    await sendSpam();
    await screen.findByRole('alert');
    const held = holdPost(COMMENT_REPORT_URL);

    await userEvent.click(dialogButton('Send'));
    await held.requested;

    expect(screen.queryByRole('alert')).toBeNull();
    held.release();
    await dialogLeft();
  });

  describe('closed while it sends', () => {
    it.each([
      {
        name: 'Cancel',
        close: () => userEvent.click(dialogButton('Cancel')),
      },
      { name: 'the ×', close: () => userEvent.click(dialogButton('Close')) },
      { name: 'Escape', close: () => userEvent.keyboard('{Escape}') },
    ])('should go on after $name, and say it was sent', async ({ close }) => {
      const held = holdPost(COMMENT_REPORT_URL);
      await renderReport();
      await sendSpam();
      await held.requested;

      await close();
      await dialogLeft();
      expect(await toastMessages()).toEqual([]);
      held.release();

      await waitFor(async () =>
        expect(await toastMessages()).toEqual(['Report sent.'])
      );
    });

    it.each([
      { status: 201, toast: 'Report sent.' },
      { status: 409, toast: "You've already reported this." },
    ])(
      'should answer a $status in the app, and leave a dialog opened since alone',
      async ({ status, toast }) => {
        const held = holdPost(COMMENT_REPORT_URL, status);
        await renderReport();
        await sendSpam();
        await held.requested;
        await userEvent.click(dialogButton('Cancel'));
        await dialogLeft();
        await openReport();

        expect(reason()).toHaveAccessibleName('Reason: Select a reason');
        held.release();
        await waitFor(async () =>
          expect(await toastMessages()).toEqual([toast])
        );
        await waitNegativeClaim();

        expect(queryDialog()).toBeInTheDocument();
        expect(screen.queryByRole('alert')).toBeNull();
        expect(message()).not.toHaveAttribute('readonly');
      },
    );
  });
});
