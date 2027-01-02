<script lang="ts">
  import IconButton from '#lib/components/buttons/IconButton.svelte';
  import { isDeleteBlocked } from '#lib/features/comments/_internal/isDeleteBlocked.ts';
  import { replyCounts } from '#lib/features/comments/_internal/replyCounts.ts';
  import { ConfirmationType } from '#lib/features/confirmation/models/ConfirmationType.ts';
  import { useConfirm } from '#lib/features/confirmation/useConfirm.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconTrash from '@tabler/icons-svelte/icons/trash';
  import type { DeleteCommentProps } from './DeleteCommentProps.ts';

  const { comment, title, isLeaving, remove }: DeleteCommentProps = $props();

  const { confirmAsync } = useConfirm();
  const { shownOf$ } = replyCounts;

  const isRefused = $derived(
    isDeleteBlocked({
      createdAt: comment.createdAt,
      replyCount: $shownOf$(comment.id, comment.replyCount),
    }),
  );

  let isAsking = $state(false);

  const askToRemove = async () => {
    isAsking = true;
    const isConfirmed = await confirmAsync({
      type: ConfirmationType.DeleteComment,
    });
    isAsking = false;
    if (isConfirmed) await remove({ comment, title });
  };
</script>

<IconButton
  label={m.button_text_delete()}
  icon={IconTrash}
  blocked={isLeaving || (isRefused && m.text_comment_delete_blocked())}
  aria-haspopup="dialog"
  aria-expanded={isAsking}
  onclick={askToRemove}
/>
