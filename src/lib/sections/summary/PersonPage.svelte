<script lang="ts">
  import { page } from '$app/state';
  import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
  import HiddenHeading from '#lib/components/headers/HiddenHeading.svelte';
  import MarkdownBody from '#lib/components/markdown/MarkdownBody.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import CreditPeriods from '#lib/features/people/components/CreditPeriods.svelte';
  import KnownFor from '#lib/features/people/components/KnownFor.svelte';
  import WatchedBox from '#lib/features/people/components/WatchedBox.svelte';
  import { NO_PERIOD } from '#lib/features/people/creditPeriods.ts';
  import { useCreditsList } from '#lib/features/people/stores/useCreditsList.ts';
  import { usePersonCredits } from '#lib/features/people/stores/usePersonCredits.ts';
  import { usePersonParams } from '#lib/features/people/stores/usePersonParams.ts';
  import { toHeroCredit } from '#lib/features/people/toHeroCredit.ts';
  import { toRole } from '#lib/features/people/toRole.ts';
  import { useQuery } from '#lib/features/query/useQuery.ts';
  import { personSummaryQuery } from '#lib/requests/queries/people/personSummaryQuery.ts';
  import PageTitle from '#lib/sections/layout/PageTitle.svelte';
  import { isEmpty } from '#lib/utils/array/isEmpty.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import { filter, map } from 'rxjs';
  import { tick } from 'svelte';
  import type { SummaryHeroProps } from './_internal/SummaryHeroProps.ts';
  import CreditsBlock from './_internal/CreditsBlock.svelte';
  import PersonLinks from './_internal/PersonLinks.svelte';
  import SummaryOverview from './_internal/SummaryOverview.svelte';
  import { toOwnTitlePath } from './_internal/toOwnTitlePath.ts';
  import { toPersonFacts } from './_internal/toPersonFacts.ts';
  import { toTitleCrumbs } from './_internal/toTitleCrumbs.ts';
  import type { InfoSection } from './InfoSection.ts';
  import MobilePoster from './MobilePoster.svelte';
  import SummaryHero from './SummaryHero.svelte';
  import SummaryInfo from './SummaryInfo.svelte';

  const CREDITS_ID = 'credits';

  const { slug }: { slug: string } = $props();

  const person = useQuery(
    fromRune(() => slug).pipe(map((slug) => personSummaryQuery({ slug }))),
  ).pipe(map(({ data }) => data));

  const { credits, periods, watched, knownFor } = usePersonCredits(
    person.pipe(filter((person) => person !== undefined)),
  );
  // The stores emit once the person has.
  const creditsStatus = $derived($credits ?? LOADING_STATUS);
  const knownForStatus = $derived($knownFor ?? LOADING_STATUS);

  const book = $derived(creditsStatus.kind === 'ready' ? creditsStatus.data : undefined);
  const params = usePersonParams({
    departments: () => book?.departments,
    periods: () => $periods,
  });
  const list = useCreditsList({ credits, params });

  const { origin } = params;
  const { pick: department } = params.department;
  const { pick: period, select: selectPeriod } = params.period;

  const heroCredit = $derived(
    book && $department
      ? toHeroCredit({ book, picked: $department.shown, title: $origin })
      : undefined,
  );

  // The title's fanart comes with the credits, so the hero waits for them.
  const isHeroPending = $derived(
    $origin !== undefined && (creditsStatus.kind === 'loading' || (book && !$department)),
  );

  const titleHero = $derived.by((): Partial<SummaryHeroProps> => {
    if (!heroCredit) return {};

    const {
      credit,
      department: { label },
    } = heroCredit;
    const role = toRole([credit]);

    return {
      backdrop: credit.media.cover.url.full,
      current: label,
      currentAs: 'true',
      crumbs: toTitleCrumbs(credit.media),
      tag: role ? { type: 'role', text: role } : undefined,
    };
  });

  async function pressPeriod(start: string) {
    const { pathname } = page.url;
    await selectPeriod(start);
    // The pick waits for a navigation in flight, which may leave this person.
    if (start === NO_PERIOD || page.url.pathname !== pathname) return;

    await tick();
    document.getElementById(CREDITS_ID)?.scrollIntoView();
  }

  const sections: ReadonlyArray<InfoSection> = $derived([
    ...($person?.biography
      ? [
          {
            id: 'biography',
            label: m.text_person_biography(),
            content: biographyContent,
          },
        ]
      : []),
    ...(knownForStatus.kind === 'empty'
      ? []
      : [
          {
            id: 'known-for',
            label: m.header_person_known_for(),
            content: knownForContent,
          },
        ]),
    ...(creditsStatus.kind === 'empty'
      ? []
      : [
          {
            id: CREDITS_ID,
            label: m.text_person_credits(),
            content: creditsContent,
          },
        ]),
  ]);
</script>

{#snippet biographyText()}
  <MarkdownBody markdown={$person?.biography ?? ''} toOwnPath={toOwnTitlePath} />
{/snippet}

{#snippet watchedBox()}
  {#if $watched}
    <WatchedBox figure={$watched} />
  {/if}
{/snippet}

{#snippet overview()}
  {#if $person}
    <!-- Keyed, so the next person's biography starts clamped. -->
    {#key $person.key}
      <SummaryOverview
        rows={toPersonFacts({ person: $person, today: new Date() })}
        text={$person.biography ? biographyText : undefined}
        actions={$watched && watchedBox}
      />
    {/key}
  {/if}
{/snippet}

{#snippet biographyContent()}
  <HiddenHeading title={m.text_person_biography()} />
  {@render overview()}
{/snippet}

{#snippet knownForContent()}
  <KnownFor status={knownForStatus} />
{/snippet}

{#snippet creditsContent()}
  <!-- Keyed, so the next person's options start closed. -->
  {#key $person?.key}
    <CreditsBlock
      credits={creditsStatus}
      {params}
      list={$list}
      periods={$periods ?? []}
      onPeriod={pressPeriod}
    />
  {/key}
{/snippet}

{#snippet headshot(loading: 'eager' | 'lazy')}
  {#if $person}
    <LazyImage
      src={$person.headshot.url.thumb}
      alt={m.image_alt_person_headshot({ name: $person.name })}
      kind="person"
      {loading}
    />
  {/if}
{/snippet}

{#snippet mobilePoster()}
  <MobilePoster>{@render headshot('lazy')}</MobilePoster>
{/snippet}

{#snippet art()}
  {@render headshot('eager')}
{/snippet}

{#snippet aside()}
  {#if $periods && !isEmpty($periods)}
    <div class="person-periods">
      <CreditPeriods
        periods={$periods}
        selected={$period?.shown ?? NO_PERIOD}
        hasHints
        onPress={pressPeriod}
      />
    </div>
  {/if}
  {#if $person}
    <PersonLinks person={$person} />
  {/if}
{/snippet}

{#if $person}
  <PageTitle title={m.page_title_person({ name: $person.name })} />

  <div class="trakt-person-page">
    <SummaryHero
      backdrop={isHeroPending ? undefined : $person.fanart.url.full}
      title={$person.name}
      year={null}
      poster={mobilePoster}
      {...titleHero}
    />
    <SummaryInfo {art} {aside} intro={$person.biography ? undefined : overview} {sections} />
  </div>
{/if}

<style lang="scss">
  .trakt-person-page {
    // A missing poster stands out from the page here.
    --color-poster-placeholder: var(--color-photo-fill);
    --color-poster-placeholder-glyph: var(--color-text-muted);

    --overview-actions-gap: var(--ni-0);

    .person-periods {
      padding-block: var(--ni-10);
      border-block-end: var(--border-thickness-xxs) solid var(--color-border);
    }
  }
</style>
