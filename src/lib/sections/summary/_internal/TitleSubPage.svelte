<script lang="ts">
  import HiddenHeading from '#lib/components/headers/HiddenHeading.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { toTargetKey } from '#lib/features/media-actions/toTargetKey.ts';
  import PageTitle from '#lib/sections/layout/PageTitle.svelte';
  import MobilePoster from '#lib/sections/summary/MobilePoster.svelte';
  import SummaryHero from '#lib/sections/summary/SummaryHero.svelte';
  import SummaryPosterImage from './SummaryPosterImage.svelte';
  import TitleInfo from './TitleInfo.svelte';
  import type { TitleSubPageInfo, TitleSubPageProps } from './TitleSubPageProps.ts';
  import { toTitleHead } from './toTitleHead.ts';

  const { title, current, hiddenHeading, children }: TitleSubPageProps =
    $props();

  const { head, href } = $derived(toTitleHead(title));

  const poster = $derived({
    ...head.poster,
    // An episode shows its season's poster, whose name would tell of the season's page.
    title: head.hero.sxe
      ? head.hero.title || head.hero.sxe
      : head.poster.title,
    href,
    ratingTarget: { type: head.media.type, id: head.media.id },
  });

  let root: HTMLElement | undefined = $state();
</script>

<PageTitle
  title={m.page_title_title_page({ page: current, media: head.pageTitle })}
/>

{#snippet mobilePoster()}
  <MobilePoster>
    <SummaryPosterImage {...poster} loading="lazy" ratingSize="sm" />
  </MobilePoster>
{/snippet}

{#snippet info({ entry, toolbar, content }: TitleSubPageInfo)}
  {#snippet band()}
    {@render toolbar?.(root)}
  {/snippet}
  <TitleInfo
    {poster}
    links={head.links}
    sections={[{ ...entry, content }]}
    activeId={entry.isCurrent ? entry.id : null}
    band={toolbar && band}
  />
{/snippet}

<div class="trakt-title-sub-page" bind:this={root}>
  <SummaryHero
    {...head.hero}
    titleHref={href}
    {current}
    poster={mobilePoster}
  />
  <HiddenHeading title={hiddenHeading ?? current} />
  {#key toTargetKey(head.media.type, head.media.id)}
    {@render children({ info, media: head.media, href })}
  {/key}
</div>

<style lang="scss">
  .trakt-title-sub-page {
    // With no ratings bar under the hero, the poster rises less; a band keeps its own rise.
    --summary-poster-overlap: calc(
      var(--sidebar-poster-overlap) + var(--ratings-bar-height)
    );
    // On a phone a detail page's column ends closer to the footer.
    --summary-column-end-gap: var(--ni-20);
  }
</style>
