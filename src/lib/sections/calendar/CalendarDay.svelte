<script lang="ts">
  import EmptyState from '#lib/components/feedback/EmptyState.svelte';
  import DateSeparator from '#lib/components/headers/DateSeparator.svelte';
  import PosterGrid from '#lib/components/media/PosterGrid.svelte';
  import type { CalendarWeekDay } from '#lib/features/calendar/models/CalendarWeekDay.ts';
  import { toLineKey } from '#lib/features/calendar/toLineKey.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import CalendarCard from './_internal/CalendarCard.svelte';
  import type { CalendarDayProps } from './CalendarDayProps.ts';

  type DayEntry = CalendarWeekDay['items'][number];

  const { day, isPending = false }: CalendarDayProps = $props();

  const entryKey = ({ item }: DayEntry) => toLineKey(item);
</script>

{#snippet dayCard({ card, isFaded }: DayEntry)}
  <CalendarCard {card} {isFaded} />
{/snippet}

<div class="trakt-calendar-day">
  <DateSeparator date={day.date} isToday={day.isToday} />
  {#if isPending}
    <!-- The date alone, so a loading week shows its days with no empty box. -->
  {:else if day.items.length > 0}
    <PosterGrid
      items={day.items}
      key={entryKey}
      item={dayCard}
      variant="frame"
      art="fanart"
    />
  {:else}
    <EmptyState>{m.text_calendar_empty_day()}</EmptyState>
  {/if}
</div>

<style lang="scss">
  // Its empty box runs edge to edge between two square bands.
  .trakt-calendar-day {
    --empty-state-radius: var(--border-radius-none);
  }
</style>
