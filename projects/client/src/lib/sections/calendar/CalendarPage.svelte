<script lang="ts">
  import SectionError from '$lib/components/feedback/SectionError.svelte';
  import { createCellRetention } from '$lib/components/menus/createCellRetention.svelte.ts';
  import PrevNextNav from '$lib/components/pagination/PrevNextNav.svelte';
  import type { StepLink } from '$lib/components/pagination/StepLink.ts';
  import MessageWithBold from '$lib/components/text/MessageWithBold.svelte';
  import { useCalendarWeek } from '$lib/features/calendar/stores/useCalendarWeek.ts';
  import { useWatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import SidenavFrame from '$lib/sections/sidenav/SidenavFrame.svelte';
  import SidenavNav from '$lib/sections/sidenav/SidenavNav.svelte';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { splitBold } from '$lib/utils/string/splitBold.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { calendarNavGroups } from './_internal/calendarNavGroups.ts';
  import { toCountLine } from './_internal/toCountLine.ts';
  import CalendarDay from './CalendarDay.svelte';
  import type { CalendarPageProps } from './CalendarPageProps.ts';

  const { week }: CalendarPageProps = $props();

  const { filter, set } = useWatchedFilter();
  const { range, reading } = useCalendarWeek({
    week: fromRune(() => week),
    watched: filter,
  });

  let body: HTMLElement | undefined = $state();

  // The cards are drawn from the days, so each new list of them is an update.
  const track = createCellRetention({
    body: () => body,
    update: () => $reading.days,
  });

  const isLoading = $derived($reading.status.kind === 'loading');
  const line = $derived($reading.count && toCountLine($reading.count));

  // Classic titled the document with the count line's own sentence. The route
  // announcer reads the title as a move lands, so a count kept from the week left stays out.
  const title = $derived(
    line && $reading.isCountOfShownWeek
      ? splitBold(line).map(({ text }) => text).join('')
      : m.page_title_calendar(),
  );

  const stepTo = (start: string | undefined, label: string): StepLink => ({
    href: UrlBuilder.calendar({ ...week, start, watched: $filter }),
    label,
  });
  const prev = $derived(stepTo($range.prev, m.text_calendar_previous_week()));
  const next = $derived(stepTo($range.next, m.text_calendar_next_week()));

  const navGroups = $derived(
    calendarNavGroups({ view: week, segment: $range.segment, watched: $filter }),
  );
</script>

<PageTitle {title} />

{#snippet eye()}
  <WatchedFilterMenu
    value={$filter}
    onValueChange={set}
    align="end"
    glyph="filled"
  />
{/snippet}

{#snippet description()}
  {#if line}<MessageWithBold message={line} />{/if}
{/snippet}

{#snippet nav()}
  {#each navGroups as { target, ...group } (target)}
    <SidenavNav {...group} />
  {/each}
{/snippet}

{#snippet bar()}
  <PrevNextNav {prev} {next} />
{/snippet}

<SidenavFrame
  title={m.text_sidenav_calendar()}
  {prev}
  {next}
  loading={isLoading}
  {eye}
  description={line ? description : undefined}
  {nav}
  {bar}
>
  <div
    class="trakt-calendar-week"
    aria-busy={isLoading}
    bind:this={body}
    {@attach track}
  >
    {#if $reading.status.kind === 'error'}
      <SectionError retry={$reading.status.retry} fallback={body} />
    {:else}
      {#each $reading.days as day (day.key)}
        <CalendarDay {day} isPending={isLoading} />
      {/each}
    {/if}
  </div>
</SidenavFrame>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-calendar-week {
    @include fallback-focus-target;
  }
</style>
