<script lang="ts">
  import HiddenHeading from '#lib/components/headers/HiddenHeading.svelte';
  import NeighbourLinks from '#lib/components/pagination/NeighbourLinks.svelte';
  import CommentsBlock from '#lib/features/comments/components/CommentsBlock.svelte';
  import { toAllCommentsLink } from '#lib/features/comments/toAllCommentsLink.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import ActionColumn from '#lib/features/media-actions/components/ActionColumn.svelte';
  import type { RatingStoreProps } from '#lib/features/media-actions/stores/useRating.ts';
  import { toTargetKey } from '#lib/features/media-actions/toTargetKey.ts';
  import ListsBlock from '#lib/features/summary/components/ListsBlock.svelte';
  import PeopleBlock from '#lib/features/summary/components/PeopleBlock.svelte';
  import PageTitle from '#lib/sections/layout/PageTitle.svelte';
  import type { InfoSection } from '#lib/sections/summary/InfoSection.ts';
  import MobilePoster from '#lib/sections/summary/MobilePoster.svelte';
  import SeasonSwitcher from '#lib/sections/summary/SeasonSwitcher.svelte';
  import SummaryHero from '#lib/sections/summary/SummaryHero.svelte';
  import SummaryRatings from '#lib/sections/summary/SummaryRatings.svelte';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import RelatedBlock from './RelatedBlock.svelte';
  import type { AnchoredSection, SummaryFrameProps } from './SummaryFrameProps.ts';
  import SummaryOverview from './SummaryOverview.svelte';
  import SummaryPosterImage from './SummaryPosterImage.svelte';
  import TitleInfo from './TitleInfo.svelte';
  import { toPersonOrigin } from './toPersonOrigin.ts';

  const {
    media,
    pageTitle,
    hero,
    neighbours,
    poster,
    stats,
    ratings,
    overview,
    progress,
    links,
    switcher,
    people,
    lists,
    related,
    comments,
    extra = [],
  }: SummaryFrameProps = $props();

  const ratingTarget: RatingStoreProps = $derived({
    type: media.type,
    id: media.id,
  });

  const { overview: synopsis, ...details } = $derived(overview);

  const titlePath = $derived(UrlBuilder.title(comments.target));

  // One link for the block and the sidebar, so the two show and hide together.
  const allComments = $derived(
    comments.status.kind === 'ready' ? toAllCommentsLink(titlePath, comments.status) : undefined,
  );

  const extraAfter = (anchor: AnchoredSection['after']) =>
    extra.filter(({ after }) => after === anchor);

  const sections: ReadonlyArray<InfoSection> = $derived([
    {
      id: 'overview',
      label: m.text_sidebar_overview(),
      content: overviewContent,
    },
    ...extraAfter('overview'),
    {
      id: 'people',
      label: m.list_title_people(),
      // Shown with the block's own link, so the two show and hide together.
      more:
        people.kind === 'ready'
          ? {
              href: UrlBuilder.titlePeople(titlePath),
              label: m.link_text_people_all(),
            }
          : undefined,
      content: peopleContent,
    },
    ...extraAfter('people'),
    {
      id: 'comments',
      label: countText.word({ count: stats?.comments, unit: 'commentsTitle' }),
      count: stats?.comments,
      more: allComments,
      content: commentsContent,
    },
    // A title on no list has no lists block to link.
    ...(lists.status.kind === 'empty'
      ? []
      : [
          {
            id: 'lists',
            label: countText.word({ count: lists.count, unit: 'listsTitle' }),
            count: lists.count,
            more: {
              href: UrlBuilder.titleLists(titlePath, 'all'),
              label: m.link_text_lists_see_all(),
            },
            content: listsContent,
          },
        ]),
  ]);
</script>

<PageTitle title={pageTitle} />

{#snippet overviewText()}
  <p>{synopsis}</p>
{/snippet}

{#snippet overviewContent()}
  <HiddenHeading title={m.text_sidebar_overview()} />
  <!-- Keyed, so the next Target's overview starts clamped and its column gets its own Target. -->
  {#key toTargetKey(media.type, media.id)}
    <SummaryOverview {...details} text={synopsis ? overviewText : undefined}>
      {#snippet actions()}
        <ActionColumn target={media} {progress} />
      {/snippet}
    </SummaryOverview>
  {/key}
{/snippet}

{#snippet peopleContent()}
  <!-- Keyed, so the next Target's row starts at its first card. -->
  {#key toTargetKey(media.type, media.id)}
    <PeopleBlock
      status={people}
      origin={toPersonOrigin(media)}
      urlOf={(department) => UrlBuilder.titlePeople(titlePath, department)}
    />
  {/key}
{/snippet}

{#snippet commentsContent()}
  <!-- Keyed, since the block reads its Target once and the page stays mounted across Targets. -->
  {#key toTargetKey(media.type, media.id)}
    <CommentsBlock {...comments} {media} {progress} {allComments} />
  {/key}
{/snippet}

{#snippet listsContent()}
  <ListsBlock
    status={lists.status}
    urlOf={(type) => UrlBuilder.titleLists(titlePath, type)}
    target={media}
  />
{/snippet}

{#snippet mobilePoster()}
  <MobilePoster>
    <SummaryPosterImage {...poster} {ratingTarget} loading="lazy" ratingSize="sm" />
  </MobilePoster>
{/snippet}

{#snippet ratingsBar()}
  <SummaryRatings {...ratings} target={media} {stats} />
{/snippet}

{#snippet neighbourLinks()}
  {#if neighbours}
    <NeighbourLinks {...neighbours} />
  {/if}
{/snippet}

{#snippet seasonSwitcher()}
  {#if switcher}
    <SeasonSwitcher {...switcher} />
  {/if}
{/snippet}

<div class="trakt-{media.type}-page">
  <SummaryHero
    {...hero}
    poster={mobilePoster}
    ratings={ratingsBar}
    neighbours={neighbours ? neighbourLinks : undefined}
  />
  <TitleInfo
    poster={{ ...poster, ratingTarget }}
    {links}
    {sections}
    switcher={switcher ? seasonSwitcher : undefined}
  />
  {#if related}
    <RelatedBlock title={media.title} status={related} />
  {/if}
</div>
