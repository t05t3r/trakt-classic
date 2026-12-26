<script lang="ts">
  import CountButton from '$lib/components/buttons/CountButton.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toKnownFigure } from '$lib/features/query/toKnownFigure.ts';
  import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
  import { useQuery } from '$lib/features/query/useQuery.ts';
  import type { EpisodeStats } from '$lib/requests/models/EpisodeStats.ts';
  import { episodeStatsQuery } from '$lib/requests/queries/episode/episodeStatsQuery.ts';
  import { whenInViewport } from '$lib/utils/actions/whenInViewport.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import IconListDetails from '@tabler/icons-svelte/icons/list-details';
  import IconMessageCircle from '@tabler/icons-svelte/icons/message-circle';
  import IconPlayerPlay from '@tabler/icons-svelte/icons/player-play';
  import IconUsers from '@tabler/icons-svelte/icons/users';
  import type { EpisodeCountsProps } from './EpisodeCountsProps.ts';

  const { show, episode }: EpisodeCountsProps = $props();

  let isInView = $state(false);

  // Off until the counts come into view, so a row never reached sends nothing.
  const stats = useQuery(
    fromRune(() =>
      episodeStatsQuery({
        slug: show.slug,
        season: episode.season,
        episode: episode.number,
        enabled: isInView,
      })
    ),
  );

  const status = $derived(toSectionStatus({ result: $stats }));

  // An answer with no content lands as null, though the query's type leaves that out.
  const toFigure = (name: 'watchers' | 'plays' | 'lists') =>
    toKnownFigure(status, (data: EpisodeStats | null) => data?.[name] ?? null);

  const commentsHref = $derived(
    UrlBuilder.titleComments(
      UrlBuilder.episode(show.slug, episode.season, episode.number),
    ),
  );
</script>

<div
  class="trakt-episode-counts"
  use:whenInViewport={() => (isInView = true)}
>
  <CountButton
    count={toFigure('watchers')}
    unit="watchers"
    label={m.text_watchers_title()}
  >
    {#snippet glyph()}<IconUsers />{/snippet}
  </CountButton>
  <CountButton
    count={toFigure('plays')}
    unit="plays"
    label={m.text_history_plays()}
  >
    {#snippet glyph()}<IconPlayerPlay />{/snippet}
  </CountButton>
  <CountButton
    count={toFigure('lists')}
    unit="lists"
    label={m.text_lists_unit()}
  >
    {#snippet glyph()}<IconListDetails />{/snippet}
  </CountButton>
  <CountButton
    count={episode.commentCount ?? null}
    unit="comments"
    label={m.text_comments_title()}
    href={commentsHref}
  >
    {#snippet glyph()}<IconMessageCircle />{/snippet}
  </CountButton>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-episode-counts {
    display: flex;
    gap: var(--gap-xs);

    // The band beside the card's strip, taller where the counts take two lines.
    @include for-tablet-sm-and-above {
      flex-wrap: wrap;
      padding-block: var(--ni-3);
    }
  }
</style>
