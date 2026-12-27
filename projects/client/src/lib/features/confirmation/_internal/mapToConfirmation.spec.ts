import { describe, expect, expectTypeOf, it } from 'vitest';
import type { ConfirmationParams } from '../models/ConfirmationParams.ts';
import { ConfirmationType } from '../models/ConfirmationType.ts';
import { mapToConfirmation } from './mapToConfirmation.ts';

describe('mapToConfirmation', () => {
  it('should take a count for every type but the restore, the one Play, Watch remaining and the whole-show hide', () => {
    expectTypeOf<{ type: 'restore-show'; title: string }>()
      .toExtend<ConfirmationParams>();
    expectTypeOf<{ type: 'remove-play'; title: string }>()
      .toExtend<ConfirmationParams>();
    expectTypeOf<{ type: 'watch-remaining'; title: string }>()
      .toExtend<ConfirmationParams>();
    expectTypeOf<{ type: 'hide-whole-show'; title: string }>()
      .toExtend<ConfirmationParams>();
    expectTypeOf<{ type: 'remove-from-history'; title: string }>().not
      .toExtend<ConfirmationParams>();
    expectTypeOf<{ type: 'mark-show-watched'; title: string }>().not
      .toExtend<ConfirmationParams>();
  });

  it('should ask to restore a show, its title as the body', () => {
    expect(
      mapToConfirmation({ type: ConfirmationType.RestoreShow, title: 'Devs' }),
    ).toEqual({
      title: 'Restore this show?',
      message: 'Devs',
      buttonText: 'Yes, restore it!',
      cancelText: 'No',
    });
  });

  it("should ask how much of the history to remove for one Play, the item's title as the body", () => {
    expect(
      mapToConfirmation({ type: ConfirmationType.RemovePlay, title: 'Devs' }),
    ).toEqual({
      title: 'Remove from history?',
      message: 'Devs',
      buttonText: 'Only this play',
      alternateText: 'All plays',
      cancelText: 'No',
    });
  });

  it('should ask what to do with a partly watched show or season, its title as the body', () => {
    expect(
      mapToConfirmation({
        type: ConfirmationType.WatchRemaining,
        title: 'Silo',
      }),
    ).toEqual({
      title: 'What would you like to do?',
      message: 'Silo',
      buttonText: 'Watch remaining',
      alternateText: 'Remove all',
      cancelText: 'Nothing',
    });
  });

  it("should ask to hide a show's last visible season, naming the show in the body", () => {
    expect(
      mapToConfirmation({
        type: ConfirmationType.HideWholeShow,
        title: 'Silo',
      }),
    ).toEqual({
      title: 'Hide the whole show?',
      message:
        '"Silo" will have no visible seasons, so it will leave your progress. You can\'t unhide it in this app.',
      buttonText: 'Yes, hide it!',
      cancelText: 'No',
    });
  });

  it('should ask to delete a comment, naming no title', () => {
    expect(mapToConfirmation({ type: ConfirmationType.DeleteComment }))
      .toEqual({
        title: 'Delete your comment?',
        message: "This can't be undone.",
        buttonText: 'Delete',
        cancelText: 'Cancel',
      });
  });

  it('should ask before written text is lost, naming no title', () => {
    expect(mapToConfirmation({ type: ConfirmationType.DiscardChanges }))
      .toEqual({
        title: 'Discard your changes?',
        message: 'Your unsaved changes will be lost.',
        buttonText: 'Discard',
        cancelText: 'Keep writing',
      });
  });
});
