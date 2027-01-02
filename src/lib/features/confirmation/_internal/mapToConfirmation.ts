import * as m from '#lib/features/i18n/messages.ts';
import type { Confirmation } from '../models/Confirmation.ts';
import type { ConfirmationParams } from '../models/ConfirmationParams.ts';
import { ConfirmationType } from '../models/ConfirmationType.ts';

export function mapToConfirmation(params: ConfirmationParams): Confirmation {
  switch (params.type) {
    case ConfirmationType.RemoveFromHistory: {
      const { title, count } = params;
      return {
        title: m.confirmation_title_remove_from_watched(),
        message:
          count === 1
            ? m.warning_prompt_remove_from_history_one({ title })
            : m.warning_prompt_remove_from_history_other({ count, title }),
        buttonText: m.button_text_remove_from_history(),
        cancelText: m.button_text_cancel(),
      };
    }
    case ConfirmationType.MarkShowWatched: {
      const { title, count } = params;
      return {
        title: m.confirmation_title_mark_as_watched(),
        message:
          count === 1
            ? m.warning_prompt_mark_show_watched_one({ title })
            : m.warning_prompt_mark_show_watched_other({ count, title }),
        buttonText: m.button_text_mark_as_watched(),
        cancelText: m.button_text_cancel(),
      };
    }
    case ConfirmationType.RestoreShow:
      return {
        title: m.confirmation_title_restore_show(),
        message: params.title,
        buttonText: m.button_text_restore_confirm(),
        cancelText: m.button_text_no(),
      };
    case ConfirmationType.RemovePlay:
      return {
        title: m.confirmation_title_remove_from_watched(),
        message: params.title,
        buttonText: m.button_text_only_this_play(),
        alternateText: m.button_text_all_plays(),
        cancelText: m.button_text_no(),
      };
    case ConfirmationType.WatchRemaining:
      return {
        title: m.confirmation_title_watch_remaining(),
        message: params.title,
        buttonText: m.button_text_watch_remaining(),
        alternateText: m.button_text_remove_all(),
        cancelText: m.button_text_nothing(),
      };
    case ConfirmationType.HideWholeShow:
      return {
        title: m.confirmation_title_hide_whole_show(),
        message: m.warning_prompt_hide_whole_show({ title: params.title }),
        buttonText: m.button_text_hide_confirm(),
        cancelText: m.button_text_no(),
      };
    case ConfirmationType.DeleteComment:
      return {
        title: m.confirmation_title_delete_comment(),
        message: m.warning_prompt_delete_comment(),
        buttonText: m.button_text_delete(),
        cancelText: m.button_text_cancel(),
      };
    case ConfirmationType.DiscardChanges:
      return {
        title: m.confirmation_title_discard_changes(),
        message: m.warning_prompt_discard_changes(),
        buttonText: m.button_text_discard(),
        cancelText: m.button_text_keep_writing(),
      };
  }
}
