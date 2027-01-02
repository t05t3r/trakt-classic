import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { PLACEHOLDERS } from '#lib/features/image/placeholders.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { buttonSnippet } from '#test/beds/buttons/buttonSnippet.ts';
import { draftComment } from '#test/beds/comments/draftComment.ts';
import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { COMMENT_FACTS } from '#mocks/data/comments/COMMENT_FACTS.ts';
import { setTimeZone } from '#test/beds/date/setTimeZone.ts';
import { renderBelowCommentForms } from '#test/beds/comments/renderBelowCommentForms.ts';
import { sendComment } from '#test/beds/comments/sendComment.ts';
import { wholeCards } from '#test/beds/comments/wholeCards.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { VIEWER_ID } from '#mocks/data/users/VIEWER_ID.ts';
import { COMMENT_URL } from '#mocks/data/comments/COMMENT_URL.ts';
import { commentResponse } from '#test/beds/request/commentResponse.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { loadedRichTextEditor } from '#test/beds/rich-text/loadedRichTextEditor.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { answerDialog } from '#test/beds/dialogs/answerDialog.ts';
import { dialogButtonLabels } from '#test/beds/dialogs/dialogButtonLabels.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { buttonNames } from '#test/beds/dom/buttonNames.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { stubClipboard } from '#test/beds/environment/stubClipboard.ts';
import { avatarImage } from '#test/beds/media/avatarImage.ts';
import { expectPanelLeft } from '#test/beds/menus/expectPanelLeft.ts';
import { openDialogByClick } from '#test/beds/menus/openDialogByClick.ts';
import { placeMenuTrigger } from '#test/beds/menus/placeMenuTrigger.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { readHint } from '#lib/components/tooltip/hint.svelte.ts';
import { stubOverflow } from '#test/beds/layout/stubOverflow.ts';
import { controlResize } from '#test/beds/resize/controlResize.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse } from 'msw';
import { createRawSnippet, tick } from 'svelte';
import type { CommentResponse } from '@trakt/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CommentCardProps } from './_internal/CommentCardProps.ts';
import CommentCard from './CommentCard.svelte';
import type { CommentFacts } from '../stores/useCommentFacts.ts';

type Stats = MediaComment['user']['stats'];

const setLayout = fakeLayouts({
  desktop: null,
  phone: WELL_KNOWN_MEDIA_QUERY.mobile,
});

function commentWith(stats: Partial<Stats>): MediaComment {
  const comment = mediaComment({ id: 1 });

  return {
    ...comment,
    user: { ...comment.user, stats: { ...comment.user.stats, ...stats } },
  };
}

const WHOLLY_TAGGED: MediaComment = {
  ...mediaComment({ id: 1 }),
  comment: '[spoiler]He\n\ndies[/spoiler]',
};

const GIF_URL = 'https://static.klipy.com/ii/abc/ea/72/gif.webp';

const SHOW_FACTS: CommentFacts = { ...COMMENT_FACTS, airedEpisodes: 36 };
const WATCHED: CommentFacts = { ...COMMENT_FACTS, isWatched: true };
const HIDDEN: CommentFacts = { ...COMMENT_FACTS, hidesSpoilers: true };

// A flagged body holding an inline spoiler.
function flaggedMarkdown(): MediaComment {
  return { ...mediaComment({ id: 1, variant: 'markdown' }), isSpoiler: true };
}

function commentBy(user: Partial<MediaComment['user']>): MediaComment {
  const comment = mediaComment({ id: 1 });

  return { ...comment, user: { ...comment.user, ...user } };
}

function commentWithGif(overrides: Partial<MediaComment> = {}): MediaComment {
  return { ...mediaComment({ id: 1 }), gif: GIF_URL, ...overrides };
}

function renderCard(props: Partial<CommentCardProps> = {}) {
  let shown: CommentCardProps = {
    comment: mediaComment({ id: 1 }),
    placement: 'block',
    facts: COMMENT_FACTS,
    remove: () => Promise.resolve(true),
    ...props,
  };
  const card = renderBelowCommentForms(CommentCard, { props: shown });

  return {
    ...card,
    // A prop left out stays as it was.
    rerender: (next: Partial<CommentCardProps>) => {
      shown = { ...shown, ...next };
      return card.rerender(shown);
    },
  };
}

function revealSpoilers() {
  return screen.queryByRole('button', { name: 'Reveal Spoilers' });
}

function passageButton() {
  return screen.queryByRole('button', { name: 'Show spoiler' });
}

function share() {
  return screen.getByRole('button', { name: 'Share' });
}

function dateLink() {
  return screen.getByRole('link', { name: '8 Nov 2024 06:21' });
}

function readMore() {
  return screen.queryByRole('button', { name: 'Read more' });
}

function spoilerContent(container: HTMLElement) {
  return container.querySelector('.comment-body .spoiler-content');
}

function gifContent(container: HTMLElement) {
  return container.querySelector('.comment-gif-reveal .spoiler-content');
}

// The one Reveal Spoilers of a comment that hides its GIF beside a passage.
function gifReveal(container: HTMLElement) {
  return within(
    assertDefined(
      container.querySelector<HTMLElement>('.comment-gif-reveal'),
      'The comment hides no GIF of its own.',
    ),
  ).getByRole('button', { name: 'Reveal Spoilers' });
}

function inlineSpoilerState(container: HTMLElement) {
  const inline = assertDefined(
    container.querySelector('[data-display="inline"]'),
    'The body has no inline spoiler.',
  );
  return inline.classList.contains('is-concealed') ? 'concealed' : 'revealed';
}

function heading() {
  return screen.getByRole('heading', { level: 3 });
}

function tags(container: HTMLElement) {
  return [...container.querySelectorAll('.trakt-tag')];
}

// What a tag draws, without the words only a screen reader gets.
function drawnTags(container: HTMLElement) {
  return tags(container).map((tag) => {
    const drawn = tag.cloneNode(true) as Element;
    drawn.querySelectorAll('.tag-hidden-words').forEach((words) =>
      words.remove()
    );
    return drawn.textContent?.trim();
  });
}

function tagColors(container: HTMLElement) {
  return tags(container).map((tag) => tag.getAttribute('data-color'));
}

function tagPair(container: HTMLElement) {
  return assertDefined(
    container.querySelector('.trakt-tag-pair'),
    'The card has no watched or rating tag.',
  );
}

function hiddenWords(container: HTMLElement) {
  return [...container.querySelectorAll('.tag-hidden-words')]
    .map((words) => words.textContent);
}

beforeEach(() => {
  setLayout('desktop');
});

describe('CommentCard', () => {
  describe('header', () => {
    it("should name a shout's author, and head it as a shout for a screen reader", () => {
      renderCard();

      expect(heading()).toHaveAccessibleName('Shout by User 1');
      expect(screen.getByText('User 1')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByText('Shout by User 1'))
        .toHaveClass('heading-hidden-words');
    });

    it("should name a review's author, and head it as a review for a screen reader", () => {
      renderCard({ comment: mediaComment({ id: 1, variant: 'review' }) });

      expect(heading()).toHaveAccessibleName('Review by User 1');
      expect(screen.getByText('User 1')).toBeInTheDocument();
    });

    it("should read VIP after a VIP's name, and ring their avatar red", () => {
      const { container } = renderCard({ comment: commentBy({ isVip: true }) });

      expect(heading()).toHaveAccessibleName('Shout by User 1, VIP');
      expect(screen.getByText('User 1')).toBeInTheDocument();
      expect(container.querySelector('[data-tier]'))
        .toHaveAttribute('data-tier', 'vip');
    });

    it('should show a deleted author with no name, picture or VIP of their own', () => {
      const { container } = renderCard({
        comment: commentBy({ isDeleted: true, isVip: true }),
      });

      expect(heading()).toHaveAccessibleName('Shout by Deleted user');
      expect(screen.queryByText(/User 1/)).not.toBeInTheDocument();
      expect(hiddenWords(container)).toEqual(["Deleted user's rating: 8"]);
      expect(avatarImage(container)).not.toBeInTheDocument();
      expect(container.querySelector('.comment-avatar img.placeholder'))
        .toBeInTheDocument();
      expect(container.querySelector('[data-tier]'))
        .toHaveAttribute('data-tier', 'regular');
    });

    it('should show a private author by name, with the placeholder in the grey ring', () => {
      const { container } = renderCard({
        comment: commentBy({
          private: true,
          avatar: { url: PLACEHOLDERS.avatar },
        }),
      });

      expect(heading()).toHaveAccessibleName('Shout by User 1');
      expect(avatarImage(container)).not.toBeInTheDocument();
      expect(container.querySelector('.comment-avatar img.placeholder'))
        .toBeInTheDocument();
      expect(container.querySelector('[data-tier]'))
        .toHaveAttribute('data-tier', 'regular');
    });

    it("should show the author's avatar from the image proxy", () => {
      const { container } = renderCard();

      expect(avatarImage(container)).toHaveAttribute(
        'src',
        '/img/users/1/avatar.webp?v=1754435517',
      );
    });

    it('should show a Gravatar avatar from Gravatar', () => {
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'gravatar' }),
      });

      expect(avatarImage(container)).toHaveAttribute(
        'src',
        'https://secure.gravatar.com/avatar/205e460b479e2e5b48aec07710c08d50?s=256&d=blank',
      );
    });

    it('should date the comment to the minute', () => {
      renderCard();

      expect(screen.getByText('8 Nov 2024 06:21')).toBeInTheDocument();
      expect(screen.queryByText(/^edited/)).not.toBeInTheDocument();
    });

    it.each(['block', 'reply'] as const)(
      "should link the date of a %s to the comment's own page",
      (placement) => {
        renderCard({ comment: mediaComment({ id: 7 }), placement });

        expect(dateLink()).toHaveAttribute('href', '/comments/7');
      },
    );

    it.each(['block', 'reply'] as const)(
      'should date the %s the address points at in plain text',
      (placement) => {
        renderCard({ placement, isCurrent: true });

        expect(screen.getByText('8 Nov 2024 06:21')).toBeInTheDocument();
        expect(screen.queryByRole('link')).toBeNull();
      },
    );

    describe('edited', () => {
      function commentEdited(updatedAt: string) {
        return {
          ...mediaComment({ id: 1 }),
          createdAt: new Date('2024-11-08T20:21:26.000Z'),
          updatedAt: new Date(updatedAt),
        };
      }

      it('should give the day of a change made on another day', () => {
        renderCard({ comment: commentEdited('2025-03-15T09:00:00.000Z') });

        expect(screen.getByText('edited 15 Mar 2025')).toBeInTheDocument();
      });

      it('should say nothing of a change made on the same day', () => {
        renderCard({ comment: commentEdited('2024-11-08T23:30:00.000Z') });

        expect(screen.queryByText(/^edited/)).not.toBeInTheDocument();
      });

      it("should tell the days apart in the viewer's time", () => {
        setTimeZone('Europe/Bucharest');
        renderCard({ comment: commentEdited('2024-11-08T23:30:00.000Z') });

        expect(screen.getByText('8 Nov 2024 22:21')).toBeInTheDocument();
        expect(screen.getByText('edited 9 Nov 2024')).toBeInTheDocument();
      });
    });
  });

  describe('tags', () => {
    it('should give the share, the episodes and the plays of a show watched in part', () => {
      const { container } = renderCard({
        comment: commentWith({ completedCount: 32, playCount: 66 }),
        facts: SHOW_FACTS,
      });

      expect(drawnTags(container)).toEqual(['88% Watched', '8']);
      expect(tagColors(container)).toEqual(['watched', 'rating']);
      expect(hiddenWords(container)).toEqual([
        ', 32 of 36 episodes, 66 plays',
        "User 1's rating: 8",
      ]);
    });

    it('should floor the share of aired episodes the author watched', () => {
      const { container } = renderCard({
        comment: commentWith({ completedCount: 33, playCount: 54 }),
        facts: { ...SHOW_FACTS, airedEpisodes: 40 },
      });

      expect(drawnTags(container).at(0)).toBe('82% Watched');
    });

    it('should fill the tag of a show watched whole', () => {
      const { container } = renderCard({
        comment: commentWith({ completedCount: 36, playCount: 38 }),
        facts: SHOW_FACTS,
      });

      expect(drawnTags(container).at(0)).toBe('100% Watched');
      expect(tagColors(container).at(0)).toBe('completed');
      expect(hiddenWords(container).at(0)).toBe(
        ', 36 of 36 episodes, 38 plays',
      );
    });

    it('should give a rating alone when the author watched no episode', () => {
      const { container } = renderCard({
        comment: commentWith({ completedCount: 0, playCount: 0 }),
        facts: SHOW_FACTS,
      });

      expect(tagColors(container)).toEqual(['rating']);
      expect(readHint(tagPair(container))).toBeUndefined();
    });

    it.each([
      { playCount: 1, text: '1 play' },
      { playCount: 54, text: '54 plays' },
    ])(
      'should give the plays of a movie or an episode, $text, and nothing more',
      ({ playCount, text }) => {
        const { container } = renderCard({
          comment: commentWith({ playCount, rating: null }),
        });

        expect(drawnTags(container)).toEqual([text]);
        expect(tagColors(container)).toEqual(['watched']);
        expect(hiddenWords(container)).toEqual([]);
        expect(readHint(tagPair(container))).toBeUndefined();
      },
    );

    it('should leave the watched tag out when the author never played it', () => {
      const { container } = renderCard({
        comment: commentWith({ playCount: 0 }),
      });

      expect(tagColors(container)).toEqual(['rating']);
    });

    it("should name the author's rating for a screen reader", () => {
      const { container } = renderCard();

      expect(drawnTags(container)).toEqual(['1 play', '8']);
      expect(screen.getByText("User 1's rating: 8"))
        .toHaveClass('tag-hidden-words');
      expect(screen.getByText('8')).toHaveAttribute('aria-hidden', 'true');
    });

    it('should give no rating of an author who gave none', () => {
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'unrated' }),
      });

      expect(tagColors(container)).toEqual(['watched']);
    });

    it('should give the episodes and the plays of a show in a tooltip of two lines', async () => {
      stubClientRects();
      const { container } = renderCard({
        comment: commentWith({ completedCount: 30, playCount: 133 }),
        facts: SHOW_FACTS,
      });

      expect(await hoverTooltipLines(tagPair(container)))
        .toEqual(['30 / 36 episodes', '133 plays']);
    });

    it('should leave the box out of a comment with no tag', () => {
      const { container } = renderCard({
        comment: commentWith({ playCount: 0, rating: null }),
      });

      expect(tags(container)).toHaveLength(0);
      expect(container.querySelector('.trakt-comment-tags'))
        .not.toBeInTheDocument();
    });

    it('should put a review first and Spoilers last', () => {
      const { container } = renderCard({
        comment: {
          ...mediaComment({ id: 1, variant: 'review' }),
          isSpoiler: true,
        },
      });

      expect(drawnTags(container)).toEqual([
        'Review',
        '1 play',
        '8',
        'Spoilers',
      ]);
      expect(tagColors(container)).toEqual([
        'neutral',
        'watched',
        'rating',
        'spoilers',
      ]);
    });

    it('should put OP first on a reply by the author of the comment on top', () => {
      const { container } = renderCard({ placement: 'reply', isOp: true });

      expect(drawnTags(container)).toEqual(['OP', '1 play', '8']);
      expect(tagColors(container).at(0)).toBe('op');
    });

    it('should mark a comment its author marked as a spoiler', () => {
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'spoiler' }),
      });

      expect(drawnTags(container)).toContain('Spoilers');
    });

    it('should mark a comment whose every word stands in spoiler tags', () => {
      const { container } = renderCard({ comment: WHOLLY_TAGGED });

      expect(drawnTags(container)).toContain('Spoilers');
    });

    it.each([
      { name: 'that spoils nothing', comment: mediaComment({ id: 1 }) },
      {
        name: 'with a passage',
        comment: mediaComment({ id: 1, variant: 'markdown' }),
      },
    ])('should carry no Spoilers tag on a comment $name', ({ comment }) => {
      renderCard({ comment });

      expect(screen.queryByText('Spoilers')).not.toBeInTheDocument();
    });
  });

  describe('body', () => {
    it('should render the comment as Markdown', () => {
      renderCard({ comment: mediaComment({ id: 1, variant: 'markdown' }) });

      expect(screen.getByText('Strong').tagName).toBe('STRONG');
    });

    it('should offer a collapsed Read more on a body taller than the clamp', () => {
      stubOverflow();
      renderCard({ comment: mediaComment({ id: 1, variant: 'long' }) });

      expect(readMore()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should offer Read more once a later resize makes the body overflow', async () => {
      const { resize } = controlResize();
      renderCard({ comment: mediaComment({ id: 1, variant: 'long' }) });
      const box = screen.getByText(/^Paragraph 1 /).closest('.clamped-content');

      expect(readMore()).not.toBeInTheDocument();

      stubOverflow();
      resize(box ?? document.body);
      await tick();

      expect(readMore()).toBeInTheDocument();
    });

    it.each(['block', 'reply'] as const)(
      'should lift the cut of a %s only while it is whole',
      async (placement) => {
        const { rerender } = renderCard({ placement });

        expect(wholeCards()).toEqual([false]);

        await rerender({ isWhole: true });

        expect(wholeCards()).toEqual([true]);

        await rerender({ isWhole: false });

        expect(wholeCards()).toEqual([false]);
      },
    );

    it('should blur a spoiler behind the Reveal Spoilers button', () => {
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'spoiler' }),
      });

      expect(spoilerContent(container)).toHaveClass('is-blurred');
      expect(spoilerContent(container)).toHaveAttribute('inert');
      expect(revealSpoilers()).toHaveAttribute('aria-expanded', 'false');
    });

    it("should keep a spoiler's Read more inert until the reveal", async () => {
      stubOverflow();
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'spoiler' }),
      });

      expect(readMore()?.closest('[inert]')).toBe(spoilerContent(container));

      await userEvent.click(
        screen.getByRole('button', { name: 'Reveal Spoilers' }),
      );

      expect(spoilerContent(container)).not.toHaveAttribute('inert');
    });

    it('should unblur a spoiler and focus it once revealed', async () => {
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'spoiler' }),
      });

      await userEvent.click(
        screen.getByRole('button', { name: 'Reveal Spoilers' }),
      );

      expect(spoilerContent(container)).not.toHaveClass('is-blurred');
      expect(revealSpoilers()).not.toBeInTheDocument();
      expect(spoilerContent(container)).toHaveFocus();
    });

    describe('with a GIF', () => {
      function gif() {
        return screen.queryByRole('img', {
          name: 'GIF attached to the comment',
        });
      }

      it('should show the GIF under the words', () => {
        const { container } = renderCard({ comment: commentWithGif() });

        expect(gif()).toHaveAttribute('src', GIF_URL);
        expect(container.querySelector('.trakt-markdown-body'))
          .toBeInTheDocument();
      });

      it('should send KLIPY no referrer', () => {
        renderCard({ comment: commentWithGif() });

        expect(gif()).toHaveAttribute('referrerpolicy', 'no-referrer');
      });

      it('should show the GIF alone when the comment has no words', () => {
        const { container } = renderCard({
          comment: commentWithGif({ comment: ' ' }),
        });

        expect(gif()).toBeInTheDocument();
        expect(container.querySelector('.trakt-markdown-body'))
          .not.toBeInTheDocument();
      });

      it("should keep a spoiler's GIF behind the reveal", () => {
        const { container } = renderCard({
          comment: commentWithGif({ isSpoiler: true }),
        });

        const concealed = spoilerContent(container);
        expect(concealed).toHaveClass('is-blurred');
        expect(concealed?.querySelector('img')).toHaveAttribute('src', GIF_URL);
      });

      describe('beside an inline spoiler', () => {
        const WITH_TAG = 'Before [spoiler]he dies[/spoiler] after';

        it('should conceal the GIF of a comment not flagged', () => {
          const { container } = renderCard({
            comment: commentWithGif({ comment: WITH_TAG }),
          });

          const concealed = gifContent(container);
          expect(concealed).toHaveClass('is-blurred');
          expect(concealed?.querySelector('img')).toHaveAttribute(
            'src',
            GIF_URL,
          );
        });

        it('should offer Reveal Spoilers on the GIF, collapsed, and Show spoiler on the words', () => {
          const { container } = renderCard({
            comment: commentWithGif({ comment: WITH_TAG }),
          });

          expect(gifReveal(container)).toHaveAttribute(
            'aria-expanded',
            'false',
          );
          expect(buttonNames()).toEqual([
            'Show spoiler',
            'Reveal Spoilers',
            'React',
            'Reply',
            'Report',
            'Share',
          ]);
        });

        it('should reveal the GIF alone and focus it, the words left concealed', async () => {
          const { container } = renderCard({
            comment: commentWithGif({ comment: WITH_TAG }),
          });

          await userEvent.click(gifReveal(container));

          expect(gifContent(container)).not.toHaveClass('is-blurred');
          expect(gifContent(container)).toHaveFocus();
          expect(revealSpoilers()).not.toBeInTheDocument();
          expect(inlineSpoilerState(container)).toBe('concealed');
        });

        it('should show the GIF and the words on a watched title, with no button', () => {
          const { container } = renderCard({
            comment: commentWithGif({ comment: WITH_TAG }),
            facts: WATCHED,
          });

          expect(gifContent(container)).not.toHaveClass('is-blurred');
          expect(inlineSpoilerState(container)).toBe('revealed');
          expect(buttonNames()).toEqual([
            'React',
            'Reply',
            'Report',
            'Share',
          ]);
        });

        it('should show the GIF and the words with the one press on a marked comment', async () => {
          const { container } = renderCard({
            comment: commentWithGif({ comment: WITH_TAG, isSpoiler: true }),
          });
          const before = spoilerContent(container)?.classList.contains(
            'is-blurred',
          );

          await userEvent.click(assertDefined(revealSpoilers()));

          expect(before).toBe(true);
          expect(spoilerContent(container)).not.toHaveClass('is-blurred');
          expect(gifContent(container)).not.toHaveClass('is-blurred');
          expect(inlineSpoilerState(container)).toBe('revealed');
          expect(buttonNames()).toEqual([
            'React',
            'Reply',
            'Report',
            'Share',
          ]);
        });

        it('should give a comment with a tag left open no reveal', () => {
          const { container } = renderCard({
            comment: commentWithGif({ comment: 'Before [spoiler]he dies' }),
          });

          expect(gifContent(container)).not.toBeInTheDocument();
          expect(gif()).toHaveAttribute('src', GIF_URL);
        });
      });

      it('should show no GIF on a comment without one', () => {
        renderCard();

        expect(gif()).not.toBeInTheDocument();
      });
    });

    it('should hold a body that spoils nothing behind no reveal', () => {
      const { container } = renderCard();

      expect(spoilerContent(container)).not.toBeInTheDocument();
      expect(revealSpoilers()).not.toBeInTheDocument();
      expect(passageButton()).not.toBeInTheDocument();
    });
  });

  describe('action row', () => {
    it('should hold the replies toggle it is given', () => {
      const repliesToggle = createRawSnippet(() => ({
        render: () => '<span>4 replies</span>',
      }));
      const { container } = renderCard({ repliesToggle });

      expect(container.querySelector('.comment-actions'))
        .toContainElement(screen.getByText('4 replies'));
    });

    it('should end in Share, after the replies toggle', () => {
      const repliesToggle = createRawSnippet(() => ({
        render: () => '<span>4 replies</span>',
      }));
      renderCard({ repliesToggle });

      expect(follows(screen.getByText('4 replies'), share())).toBe(true);
    });

    it.each(['block', 'reply'] as const)(
      'should hold React, Reply, Report and Share alone on a %s with no reactions and no toggle, the glyph of Share in the count colour',
      (placement) => {
        const { container } = renderCard({ placement });

        const row = assertDefined(
          container.querySelector<HTMLElement>('.comment-actions'),
        );

        expect(buttonNames(row)).toEqual([
          'React',
          'Reply',
          'Report',
          'Share',
        ]);
        expect(share().querySelector('.tabler-icon-share-2'))
          .toHaveAttribute('data-color', 'count');
      },
    );

    it('should hold React, then the reactions, Reply, then the toggle, Report and Share', () => {
      renderCard({
        comment: mediaComment({ id: 1, reactions: { like: 2, love: 5 } }),
        repliesToggle: buttonSnippet('4 replies'),
      });

      expect(buttonNames()).toEqual([
        'React',
        'Love, 5',
        'Like, 2',
        'All reactions',
        'Reply',
        '4 replies',
        'Report',
        'Share',
      ]);
    });

    // The row wraps, and this box keeps the two on one line.
    it('should hold the replies toggle and the icons in one box, apart from the reactions', () => {
      const { container } = renderCard({
        repliesToggle: createRawSnippet(() => ({
          render: () => '<span>4 replies</span>',
        })),
      });
      const box = container.querySelector('.comment-actions-end');

      expect(box).toContainElement(screen.getByText('4 replies'));
      expect(box).toContainElement(share());
      expect(box).not.toContainElement(
        screen.getByRole('button', { name: 'React' }),
      );
    });

    it('should end a reaction panel with its row on a phone', async () => {
      stubClientRects();
      setLayout('phone');
      const { container } = renderCard();
      const row = assertDefined(
        container.querySelector<HTMLElement>('.comment-actions'),
      );
      await waitForEnabled(screen.getByRole('button', { name: 'React' }));
      placeMenuTrigger(row, { left: 10, width: 355 });

      // The bed's panels are 210 wide.
      await expectPanelLeft(await openDialogByClick('React', 'React'), 155);
    });

    it('should hint Share', async () => {
      stubClientRects();
      renderCard();

      expect(await hoverTooltipLines(share())).toEqual(['Share']);
    });

    it.each(
      [
        { placement: 'block', isCurrent: false },
        { placement: 'reply', isCurrent: false },
        { placement: 'block', isCurrent: true },
        { placement: 'reply', isCurrent: true },
      ] as const,
    )(
      "should copy the address of the comment's own page on a $placement with isCurrent $isCurrent",
      async ({ placement, isCurrent }) => {
        const written = stubClipboard();
        renderCard({ comment: mediaComment({ id: 7 }), placement, isCurrent });

        await userEvent.click(share());

        await waitFor(() =>
          expect(written).toEqual([`${window.location.origin}/comments/7`])
        );
      },
    );

    describe.each([
      { name: 'Share', control: share },
      { name: 'the date', control: dateLink },
    ])('once $name is pressed', ({ control }) => {
      const press = async () => {
        control().addEventListener('click', (event) => event.preventDefault());
        await userEvent.click(control());
      };

      it('should leave a spoiler as it was, hidden and then shown', async () => {
        stubClipboard();
        const { container } = renderCard({
          comment: mediaComment({ id: 1, variant: 'spoiler' }),
        });

        await press();
        expect(spoilerContent(container)).toHaveAttribute('inert');
        await userEvent.click(assertDefined(revealSpoilers()));
        await press();

        expect(spoilerContent(container)).not.toHaveAttribute('inert');
        expect(revealSpoilers()).toBeNull();
      });

      it('should leave a cut body as it was, cut and then whole', async () => {
        stubClipboard();
        stubOverflow();
        renderCard();

        await press();
        expect(readMore()).toHaveAttribute('aria-expanded', 'false');
        await userEvent.click(assertDefined(readMore()));
        await press();

        expect(screen.getByRole('button', { name: 'Read less' }))
          .toHaveAttribute('aria-expanded', 'true');
      });
    });
  });

  describe('spoilers', () => {
    it('should blur a comment whose every word stands in spoiler tags as one', () => {
      const { container } = renderCard({ comment: WHOLLY_TAGGED });

      expect(spoilerContent(container)).toHaveClass('is-blurred');
      expect(revealSpoilers()).toBeInTheDocument();
      expect(passageButton()).not.toBeInTheDocument();
    });

    it('should blur a passage alone, and show it on a press', async () => {
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'markdown' }),
      });
      const before = inlineSpoilerState(container);
      const button = assertDefined(passageButton());

      await userEvent.click(button);

      expect(before).toBe('concealed');
      expect(revealSpoilers()).not.toBeInTheDocument();
      expect(inlineSpoilerState(container)).toBe('revealed');
    });

    it('should blur a comment that spoils nothing when the viewer hides spoilers, with no tag', () => {
      const { container } = renderCard({ facts: HIDDEN });

      expect(spoilerContent(container)).toHaveClass('is-blurred');
      expect(revealSpoilers()).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText('Spoilers')).not.toBeInTheDocument();
    });

    it.each([
      {
        name: 'a comment the viewer hides',
        comment: mediaComment({ id: 1, variant: 'markdown' }),
        facts: HIDDEN,
      },
      {
        name: 'a marked comment',
        comment: flaggedMarkdown(),
        facts: COMMENT_FACTS,
      },
    ])(
      'should show the passages of $name with the one press, the focus on its text',
      async ({ comment, facts }) => {
        const { container } = renderCard({ comment, facts });
        const passageBefore = passageButton();

        await userEvent.click(assertDefined(revealSpoilers()));

        expect(passageBefore).not.toBeInTheDocument();
        expect(spoilerContent(container)).not.toHaveClass('is-blurred');
        expect(inlineSpoilerState(container)).toBe('revealed');
        expect(spoilerContent(container)).toHaveFocus();
      },
    );

    it('should keep the Spoilers tag after the reveal', async () => {
      const { container } = renderCard({
        comment: mediaComment({ id: 1, variant: 'spoiler' }),
      });

      await userEvent.click(assertDefined(revealSpoilers()));

      expect(drawnTags(container)).toContain('Spoilers');
    });

    describe('once the viewer no longer hides spoilers', () => {
      const WITH_PASSAGE_AND_GIF = commentWithGif({
        comment: mediaComment({ id: 1, variant: 'markdown' }).comment,
      });

      it('should keep a comment shown by a press in clear, also once they hide them again', async () => {
        const { container, rerender } = renderCard({
          comment: WITH_PASSAGE_AND_GIF,
          facts: HIDDEN,
        });
        await userEvent.click(assertDefined(revealSpoilers()));

        await rerender({ facts: COMMENT_FACTS });

        expect(container.querySelector('.is-blurred')).not.toBeInTheDocument();
        expect(buttonNames()).toEqual([
          'React',
          'Reply',
          'Report',
          'Share',
        ]);

        await rerender({ facts: HIDDEN });

        expect(container.querySelector('.is-blurred')).not.toBeInTheDocument();
        expect(buttonNames()).toEqual([
          'React',
          'Reply',
          'Report',
          'Share',
        ]);
      });

      it('should blur the passage and the GIF alone of a comment never shown', async () => {
        const { container, rerender } = renderCard({
          comment: WITH_PASSAGE_AND_GIF,
          facts: HIDDEN,
        });

        await rerender({ facts: COMMENT_FACTS });

        expect(revealSpoilers()).toBe(gifReveal(container));
        expect(inlineSpoilerState(container)).toBe('concealed');
        expect(container.querySelectorAll('.is-blurred')).toHaveLength(2);
      });
    });

    describe('once the comment is edited', () => {
      const EDITED_AT = new Date('2024-11-10T06:21:26.000Z');
      const TAGGED = commentWithGif({
        comment: 'It was [spoiler]the butler[/spoiler].',
      });

      const byViewer = (comment: MediaComment): MediaComment => ({
        ...comment,
        user: { ...comment.user, id: VIEWER_ID },
      });

      const pencil = () => screen.getByRole('button', { name: 'Edit' });

      // Sends an edit and opens a reply, so the body shows again before Trakt's answer lands.
      async function sendHeldEdit(answer: () => Response) {
        const held = holdResponse(answer);
        recordBodies(COMMENT_URL, { method: 'put', answer: held.answer });
        await draftComment(pencil());
        await sendComment('Save');
        await held.requested;
        await userEvent.click(screen.getByRole('button', { name: 'Reply' }));

        return held;
      }

      function sendEdit(comment: MediaComment, updatedAt = EDITED_AT) {
        const answer = commentResponse({ id: 1, variant: 'own' });

        return sendHeldEdit(() =>
          HttpResponse.json(
            {
              ...answer,
              comment: `${comment.comment} Again.`,
              gif: comment.gif ? { url: comment.gif } : null,
              spoiler: comment.isSpoiler,
              updated_at: updatedAt.toISOString(),
              // What the answer of an edit may leave out, as it does the reactions.
              user: { ...answer.user, images: { avatar: { full: '' } } },
            } satisfies CommentResponse,
          )
        );
      }

      it('should open no second edit on any of its cards until the first has landed, then open on its text', async () => {
        const comment = byViewer(mediaComment({ id: 1 }));
        renderCard({ comment });
        const first = pencil();
        const held = await sendEdit(comment);

        await userEvent.click(first);
        await waitNegativeClaim();

        expect(screen.queryByRole('form')).toBeNull();
        expect(first).toHaveAttribute('aria-disabled', 'true');
        const { container } = renderCard({ comment });
        expect(within(container).getByRole('button', { name: 'Edit' }))
          .toHaveAttribute('aria-disabled', 'true');

        held.release();
        await userEvent.click(await waitForEnabled(first));

        expect((await loadedRichTextEditor()).getText())
          .toBe('Comment 1 Again.');
      });

      it('should open on the old text once an edit has failed', async () => {
        renderCard({ comment: byViewer(mediaComment({ id: 1 })) });
        const held = await sendHeldEdit(() =>
          new HttpResponse(null, { status: 422 })
        );
        expect(pencil()).toHaveAttribute('aria-disabled', 'true');

        held.release();
        await userEvent.click(await waitForEnabled(pencil()));

        expect((await loadedRichTextEditor()).getText()).toBe('Comment 1');
      });

      it('should show the later version, the day of its change and the reactions of the read', async () => {
        const comment = byViewer(
          mediaComment({ id: 1, reactions: { love: 3 } }),
        );
        const { container } = renderCard({ comment });
        const avatar = assertDefined(avatarImage(container)).getAttribute(
          'src',
        );

        (await sendEdit(comment)).release();

        await waitFor(() =>
          expect(container).toHaveTextContent('Comment 1 Again.')
        );
        expect(container).toHaveTextContent('edited 10 Nov 2024');
        expect(screen.getByRole('button', { name: /3/ })).toBeInTheDocument();
        expect(avatarImage(container)).toHaveAttribute('src', avatar);
      });

      it('should keep a read later than the edit', async () => {
        const comment = {
          ...byViewer(mediaComment({ id: 1 })),
          updatedAt: new Date('2024-11-12T06:21:26.000Z'),
        };
        const { container } = renderCard({ comment });

        (await sendEdit(comment, EDITED_AT)).release();
        await waitNegativeClaim();

        expect(container).toHaveTextContent('Comment 1');
        expect(container).not.toHaveTextContent('Again.');
      });

      it('should hide again a comment the viewer had shown', async () => {
        const comment = byViewer(mediaComment({ id: 1, variant: 'spoiler' }));
        const { container } = renderCard({ comment });
        const { release } = await sendEdit(comment);
        await userEvent.click(assertDefined(revealSpoilers()));
        expect(revealSpoilers()).not.toBeInTheDocument();

        release();

        await waitFor(() => expect(container).toHaveTextContent('Again.'));
        expect(revealSpoilers()).toBeInTheDocument();
        expect(spoilerContent(container)).toHaveAttribute('inert');
      });

      it('should hide again a passage and a GIF the viewer had shown', async () => {
        const comment = byViewer(TAGGED);
        const { container } = renderCard({ comment });
        const { release } = await sendEdit(comment);
        await userEvent.click(assertDefined(passageButton()));
        await userEvent.click(gifReveal(container));
        expect(container.querySelectorAll('.is-blurred')).toHaveLength(0);

        release();

        await waitFor(() => expect(container).toHaveTextContent('Again.'));
        expect(container.querySelectorAll('.is-blurred')).toHaveLength(2);
      });

      it('should keep a shown spoiler in clear over a new read of the same version', async () => {
        const comment = mediaComment({ id: 1, variant: 'spoiler' });
        const { rerender } = renderCard({ comment });
        await userEvent.click(assertDefined(revealSpoilers()));

        await rerender({
          comment: mediaComment({ id: 1, variant: 'spoiler' }),
        });

        expect(revealSpoilers()).not.toBeInTheDocument();
      });
    });

    describe('on a watched title', () => {
      it.each([
        {
          name: 'a marked comment',
          comment: mediaComment({ id: 1, variant: 'spoiler' }),
          facts: WATCHED,
          tag: true,
        },
        {
          name: 'a comment all in spoiler tags',
          comment: WHOLLY_TAGGED,
          facts: WATCHED,
          tag: true,
        },
        {
          name: 'a comment the viewer hides',
          comment: mediaComment({ id: 1 }),
          facts: { ...HIDDEN, isWatched: true },
          tag: false,
        },
      ])(
        'should show $name from the start, with no button',
        ({ comment, facts, tag }) => {
          const { container } = renderCard({ comment, facts });

          expect(spoilerContent(container)).not.toHaveClass('is-blurred');
          expect(spoilerContent(container)).not.toHaveAttribute('inert');
          expect(buttonNames()).toEqual([
            'React',
            'Reply',
            'Report',
            'Share',
          ]);
          expect(drawnTags(container).includes('Spoilers')).toBe(tag);
        },
      );

      it('should show a passage of an open comment from the start, with no button', () => {
        const { container } = renderCard({
          comment: mediaComment({ id: 1, variant: 'markdown' }),
          facts: WATCHED,
        });

        expect(inlineSpoilerState(container)).toBe('revealed');
        expect(passageButton()).not.toBeInTheDocument();
      });

      it('should show a passage of a marked comment from the start', () => {
        const { container } = renderCard({
          comment: flaggedMarkdown(),
          facts: WATCHED,
        });

        expect(spoilerContent(container)).not.toHaveClass('is-blurred');
        expect(inlineSpoilerState(container)).toBe('revealed');
      });

      it('should show a marked comment and its passage once the title is watched, and keep them shown after', async () => {
        const { container, rerender } = renderCard({
          comment: flaggedMarkdown(),
        });
        const before = spoilerContent(container)?.classList.contains(
          'is-blurred',
        );

        await rerender({ facts: WATCHED });
        await rerender({ facts: COMMENT_FACTS });

        expect(before).toBe(true);
        expect(spoilerContent(container)).not.toHaveClass('is-blurred');
        expect(inlineSpoilerState(container)).toBe('revealed');
      });

      it('should show a passage once the title is watched, and keep it shown after', async () => {
        const { container, rerender } = renderCard({
          comment: mediaComment({ id: 1, variant: 'markdown' }),
        });
        const before = inlineSpoilerState(container);

        await rerender({ facts: WATCHED });
        await rerender({ facts: COMMENT_FACTS });

        expect(before).toBe('concealed');
        expect(inlineSpoilerState(container)).toBe('revealed');
      });

      it('should keep a passage shown by a press once the title is watched', async () => {
        const { container, rerender } = renderCard({
          comment: mediaComment({ id: 1, variant: 'markdown' }),
        });
        await userEvent.click(assertDefined(passageButton()));

        await rerender({ facts: WATCHED });

        expect(inlineSpoilerState(container)).toBe('revealed');
      });
    });
  });

  describe('reply', () => {
    it('should head a reply one level below a comment', () => {
      renderCard({ placement: 'reply' });

      expect(screen.getByRole('heading', { level: 4 }))
        .toHaveAccessibleName('Shout by User 1');
      expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
    });
  });

  describe('the comment the address points at', () => {
    it.each(
      [
        { placement: 'reply', isCurrent: true, marks: ['true'] },
        { placement: 'reply', isCurrent: false, marks: [null] },
        { placement: 'block', isCurrent: true, marks: [null] },
      ] as const,
    )(
      'should mark a $placement with isCurrent $isCurrent as $marks',
      ({ placement, isCurrent, marks }) => {
        renderCard({ placement, isCurrent });

        expect(
          screen.getAllByRole('article').map((card) =>
            card.getAttribute('aria-current')
          ),
        ).toEqual(marks);
      },
    );
  });

  it.each(['block', 'reply'] as const)(
    'should set the %s placement on the card',
    (placement) => {
      const { container } = renderCard({ placement });

      expect(container.querySelector('.trakt-comment-card'))
        .toHaveAttribute('data-placement', placement);
    },
  );

  describe('Report', () => {
    it("should stand before Share on another's comment alone", async () => {
      const { rerender } = renderCard({ comment: mediaComment({ id: 8 }) });
      const others = buttonNames();

      await rerender({ comment: mediaComment({ id: 7, variant: 'own' }) });

      expect(others).toEqual([
        'React',
        'Reply',
        'Report',
        'Share',
      ]);
      expect(buttonNames()).not.toContain('Report');
    });

    it('should not show while the viewer is not known', () => {
      renderCard({ facts: { ...COMMENT_FACTS, viewerId: undefined } });

      expect(buttonNames()).toEqual(['React', 'Reply', 'Share']);
    });
  });

  describe('Delete', () => {
    const OWN = mediaComment({ id: 7, variant: 'own' });
    const bin = () => screen.getByRole('button', { name: 'Delete' });
    const question = () =>
      screen.findByRole('dialog', { name: 'Delete your comment?' });

    it("should stand before Share on the viewer's own comment alone", async () => {
      const { rerender } = renderCard({ comment: OWN });
      const own = buttonNames();

      await rerender({ comment: mediaComment({ id: 8 }) });

      expect(own).toEqual([
        'React',
        'Reply',
        'Edit',
        'Delete',
        'Share',
      ]);
      expect(buttonNames()).not.toContain('Delete');
    });

    it('should not show while the viewer is not known', () => {
      renderCard({
        comment: OWN,
        facts: { ...COMMENT_FACTS, viewerId: undefined },
      });

      expect(buttonNames()).toEqual(['React', 'Reply', 'Share']);
    });

    it('should ask first, and delete nothing on Cancel', async () => {
      const remove = vi.fn();
      renderCard({ comment: OWN, remove });

      const opener = bin();
      await userEvent.click(opener);

      expect(await question()).toHaveTextContent("This can't be undone.");
      expect(dialogButtonLabels(await question()))
        .toEqual(expect.arrayContaining(['Cancel', 'Delete']));
      expect(opener).toHaveAttribute('aria-expanded', 'true');

      await answerDialog('Delete your comment?', 'Cancel');

      expect(remove).not.toHaveBeenCalled();
      expect(opener).toHaveAttribute('aria-expanded', 'false');
      await waitFor(() => expect(opener).toHaveFocus());
    });

    it("should delete the comment of the card's title once confirmed", async () => {
      const remove = vi.fn().mockResolvedValue(true);
      renderCard({ comment: OWN, remove });

      await userEvent.click(bin());
      await answerDialog('Delete your comment?', 'Delete');

      await waitFor(() =>
        expect(remove).toHaveBeenCalledExactlyOnceWith({
          comment: OWN,
          title: COMMENT_FACTS.title,
        })
      );
    });

    it('should say why it is blocked, and ask nothing', async () => {
      renderCard({ comment: { ...OWN, replyCount: 1 } });
      const blocked = screen.getByRole('button', {
        name:
          "Delete, Comments older than two weeks with replies can't be deleted.",
      });

      await userEvent.click(blocked);
      await waitNegativeClaim();

      expect(blocked).toHaveAttribute('aria-disabled', 'true');
      expect(blocked).toHaveFocus();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('Reply and Edit', () => {
    const own = (overrides: Partial<MediaComment> = {}): MediaComment => ({
      ...mediaComment({ id: 1, variant: 'own' }),
      comment: 'A slow and clever little film',
      ...overrides,
    });
    const reply = () => screen.getByRole('button', { name: /^Reply/ });
    const pencil = () => screen.queryByRole('button', { name: 'Edit' });
    const form = () => screen.queryByRole('form');

    it('should block Reply with its reason while Trakt has paused commenting', async () => {
      renderCard({
        facts: { ...COMMENT_FACTS, commentingBlocked: 'Commenting is paused.' },
      });

      await userEvent.click(reply());

      expect(reply()).toHaveAccessibleName('Reply, Commenting is paused.');
      expect(reply()).toHaveAttribute('aria-disabled', 'true');
      expect(reply()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should leave Reply inert, with no reason, until the settings are known', async () => {
      renderCard({ facts: { ...COMMENT_FACTS, commentingBlocked: true } });

      await userEvent.click(reply());

      expect(reply()).toHaveAccessibleName('Reply');
      expect(reply()).toHaveAttribute('aria-disabled', 'true');
      expect(reply()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should turn Reply to its open look on a press, and back on a second', async () => {
      renderCard();

      await userEvent.click(reply());
      expect(reply()).toHaveAttribute('aria-expanded', 'true');

      await userEvent.click(reply());
      expect(reply()).toHaveAttribute('aria-expanded', 'false');
    });

    it("should hold the pencil before the bin on the viewer's own card, paused or not", () => {
      renderCard({
        comment: own(),
        facts: { ...COMMENT_FACTS, commentingBlocked: true },
      });

      expect(buttonNames()).toEqual([
        'React',
        'Reply',
        'Edit',
        'Delete',
        'Share',
      ]);
      expect(pencil()).not.toHaveAttribute('aria-disabled');
    });

    it.each([
      { name: "another's card", props: {} },
      {
        name: 'a card whose viewer is not known yet',
        props: {
          comment: own(),
          facts: { ...COMMENT_FACTS, viewerId: undefined },
        },
      },
    ])('should hold no pencil on $name', ({ props }) => {
      renderCard(props);

      expect(pencil()).toBeNull();
    });

    it("should open the text in the body's place, between the head and the action row", async () => {
      const { container } = renderCard({ comment: own() });

      await userEvent.click(assertDefined(pencil()));
      const editor = await loadedRichTextEditor();

      expect(form()).toHaveAccessibleName('Edit your comment');
      expect(editor.getText()).toBe('A slow and clever little film');
      expect(container.querySelector('.comment-body')).toBeNull();
      expect(follows(heading(), assertDefined(form()))).toBe(true);
      expect(follows(assertDefined(form()), reply())).toBe(true);
      expect(pencil()).toHaveAttribute('aria-expanded', 'true');
      expect(reply()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should bring the body back on Cancel, the focus on the pencil', async () => {
      const { container } = renderCard({ comment: own() });
      await userEvent.click(assertDefined(pencil()));
      await loadedRichTextEditor();

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

      await waitFor(() => expect(pencil()).toHaveFocus());
      expect(form()).toBeNull();
      expect(container.querySelector('.comment-body'))
        .toHaveTextContent('A slow and clever little film');
      expect(pencil()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should show the new text and its day on Save, its spoilers hidden again, the focus on the pencil', async () => {
      const spoiler = own({ isSpoiler: true });
      const bodies = recordBodies(COMMENT_URL, {
        method: 'put',
        answer: () =>
          HttpResponse.json({
            ...commentResponse({ id: 1, variant: 'own' }),
            comment: 'A slow and clever little film again',
            spoiler: true,
            updated_at: '2024-11-10T06:21:26.000Z',
          }),
      });
      const { container } = renderCard({ comment: spoiler });
      await userEvent.click(assertDefined(revealSpoilers()));
      await userEvent.click(assertDefined(pencil()));
      const editor = await loadedRichTextEditor();

      editor.commands.insertContentAt(
        editor.state.doc.content.size - 1,
        ' again',
      );
      await sendComment('Save');

      await waitFor(() => expect(pencil()).toHaveFocus());
      expect(bodies).toEqual([
        { comment: 'A slow and clever little film again', spoiler: true },
      ]);
      expect(container.querySelector('.comment-body'))
        .toHaveTextContent('A slow and clever little film again');
      expect(screen.getByText('edited 10 Nov 2024')).toBeInTheDocument();
      expect(revealSpoilers()).toBeInTheDocument();
    });
  });
});
