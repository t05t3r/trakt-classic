<script lang="ts">
  import CountButton from '#lib/components/buttons/CountButton.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { toKnownFigure } from '#lib/features/query/toKnownFigure.ts';
  import { toSectionStatus } from '#lib/features/query/toSectionStatus.ts';
  import { useQuery } from '#lib/features/query/useQuery.ts';
  import { episodeStatsQuery } from '#lib/requests/queries/episode/episodeStatsQuery.ts';
  import { whenInViewport } from '#lib/utils/attachments/whenInViewport.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import IconAlignLeft from '@tabler/icons-svelte/icons/align-left';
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
      }),
    ),
  );

  const status = $derived(toSectionStatus({ result: $stats }));

  const toFigure = (name: 'watchers' | 'plays' | 'lists') =>
    toKnownFigure(status, (data) => data[name]);

  const path = $derived(UrlBuilder.episode(show.slug, episode.season, episode.number));
</script>

<div class="trakt-episode-counts" {@attach whenInViewport(() => (isInView = true))}>
  <CountButton count={toFigure('watchers')} unit="watchers" label={m.text_watchers_title()}>
    {#snippet glyph()}<IconUsers />{/snippet}
  </CountButton>
  <CountButton count={toFigure('plays')} unit="plays" label={m.text_history_plays()}>
    {#snippet glyph()}<IconPlayerPlay />{/snippet}
  </CountButton>
  <CountButton
    count={toFigure('lists')}
    unit="lists"
    label={m.text_lists_unit()}
    href={UrlBuilder.titleLists(path)}
  >
    {#snippet glyph()}<IconAlignLeft />{/snippet}
  </CountButton>
  <CountButton
    count={episode.commentCount ?? null}
    unit="comments"
    label={m.text_comments_title()}
    href={UrlBuilder.titleComments(path)}
  >
    {#snippet glyph()}<IconMessageCircle />{/snippet}
  </CountButton>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-episode-counts {
    display: flex;
    // Four long figures can be wider than a phone.
    flex-wrap: wrap;
    gap: var(--gap-xs);

    // The band beside the card's strip.
    @include for-tablet-sm-and-above {
      padding-block: var(--ni-3);
    }

    // Two and two whatever the figures, so the row above stays put as they land.
    @include for-tablet-sm {
      display: grid;
      grid-template-columns: repeat(2, max-content);
      justify-items: start;
    }
  }
</style>
