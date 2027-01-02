<script lang="ts" module>
  import {
    EYE_STATES,
    type EyeMode,
    type EyeState,
  } from '#lib/features/filters/EYE_STATES.ts';
  import * as m from '#lib/features/i18n/messages.ts';

  const LABELS: Readonly<Record<EyeState, () => string>> = {
    watched: m.tag_text_watched,
    watching: m.text_eye_state_watching,
    unwatched: m.text_eye_state_unwatched,
    dropped: m.tag_text_dropped,
    watchlisted: m.text_eye_state_watchlisted,
    unwatchlisted: m.text_eye_state_unwatchlisted,
    rated: m.text_eye_state_rated,
    unrated: m.text_eye_state_unrated,
    released: m.text_eye_state_released,
    unreleased: m.text_eye_state_unreleased,
    noreleasedate: m.text_eye_state_noreleasedate,
    self: m.text_eye_state_self,
  };

  const GROUP_STARTS: ReadonlySet<EyeState> = new Set([
    'watched',
    'watchlisted',
    'rated',
    'released',
    'self',
  ]);
</script>

<script lang="ts">
  import DropdownButton from '#lib/components/buttons/DropdownButton.svelte';
  import StruckGlyph from '#lib/components/buttons/StruckGlyph.svelte';
  import Menu from '#lib/components/menus/Menu.svelte';
  import MenuDivider from '#lib/components/menus/MenuDivider.svelte';
  import MenuItemShell from '#lib/components/menus/MenuItemShell.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import IconContrastFilled from '@tabler/icons-svelte/icons/contrast-filled';
  import IconEye from '@tabler/icons-svelte/icons/eye';
  import IconEyeFilled from '@tabler/icons-svelte/icons/eye-filled';
  import IconEyeOff from '@tabler/icons-svelte/icons/eye-off';
  import type { WatchedFilterMenuProps } from './WatchedFilterMenuProps.ts';

  const {
    states,
    onChange,
    hasSelf = false,
    glyph = 'outline',
  }: WatchedFilterMenuProps = $props();

  const isActive = $derived(Object.keys(states).length > 0);
  const Eye = $derived(glyph === 'filled' ? IconEyeFilled : IconEye);
  const rows = $derived(
    EYE_STATES.filter((state) => state !== 'self' || hasSelf),
  );

  const press = (state: EyeState, mode: EyeMode) =>
    onChange(({ [state]: current, ...others }) =>
      current === mode ? others : { ...others, [state]: mode }
    );
</script>

{#snippet toggle(state: EyeState, mode: EyeMode)}
  <MenuItemShell
    checked={states[state] === mode}
    onSelect={() => press(state, mode)}
    closeOnSelect={false}
  >
    <span class="eye-toggle">
      {#if mode === 'fade'}
        <IconContrastFilled
          class="eye-toggle-glyph trakt-icon-mirrored"
          aria-hidden="true"
        />
      {:else}
        <IconEyeOff class="eye-toggle-glyph" aria-hidden="true" />
      {/if}
      <!-- Text, not an aria-label, so typing a letter in the menu finds the toggle. -->
      <span class="eye-toggle-name">
        {mode === 'fade'
          ? m.button_label_eye_fade({ state: LABELS[state]() })
          : m.button_label_eye_hide({ state: LABELS[state]() })}
      </span>
    </span>
  </MenuItemShell>
{/snippet}

<Menu label={m.button_label_watched_filter()} align="end" isEndInset>
  {#snippet trigger({ props })}
    <DropdownButton
      {...props}
      label={m.button_label_watched_filter()}
      variant="icon"
      selected={isActive}
      {@attach hint(() => ({ content: m.button_label_watched_filter() }))}
    >
      <span class="trakt-watched-filter-menu">
        <StruckGlyph struck={isActive}>
          <Eye aria-hidden="true" />
        </StruckGlyph>
      </span>
    </DropdownButton>
  {/snippet}

  <div class="trakt-eye-row">
    <MenuItemShell onSelect={() => onChange(() => ({}))} closeOnSelect={false}>
      <span class="eye-show-all no-wrap">{m.button_text_eye_show_all()}</span>
    </MenuItemShell>
    <span class="eye-column-head">{m.header_eye_fade()}</span>
    <span class="eye-column-head">{m.button_text_hide()}</span>
  </div>
  {#each rows as state (state)}
    {#if GROUP_STARTS.has(state)}
      <MenuDivider />
    {/if}
    <div class="trakt-eye-row">
      <span class="eye-label no-wrap">{LABELS[state]()}</span>
      {@render toggle(state, 'fade')}
      {@render toggle(state, 'hide')}
    </div>
  {/each}
</Menu>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-watched-filter-menu {
    display: inline-flex;
  }

  .trakt-eye-row {
    @include control-font;

    display: grid;
    grid-template-columns: 1fr var(--control-height) var(--control-height);
    align-items: center;
    padding-inline: var(--dropdown-padding-inline) var(--ni-6);

    .eye-label {
      padding-inline-end: var(--ni-25);
    }

    // Its fill starts before the label, so the label stays in line with the rows' below.
    .eye-show-all {
      position: relative;
      display: flex;
      align-items: center;
      height: var(--control-height);
      margin-inline-start: var(--ni-neg-6);
      padding-inline: var(--ni-6) var(--ni-25);
      border-radius: var(--border-radius-l);
      background: var(--menu-row-fill, none);
    }

    .eye-column-head {
      color: var(--color-control-label);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-micro);
      font-weight: var(--font-weight-heading);
      text-align: center;
      text-transform: uppercase;
    }

    .eye-toggle {
      // Holds the focus ring, and keeps the hidden name from adding to the menu's scroll height.
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      height: var(--control-height);
      border-radius: var(--border-radius-l);
      background: var(--menu-row-fill, none);
      color: var(--color-control-label);

      .eye-toggle-name {
        @include visually-hidden;
      }

      :global(.eye-toggle-glyph) {
        @include control-glyph;
      }
    }

    :global([aria-checked='true'] .eye-toggle) {
      color: var(--color-toggle-selected);
    }
  }

  // The menu item around each has the focus.
  :global(:focus-visible) > .eye-show-all::after,
  :global(:focus-visible) > .eye-toggle::after {
    @include focus-ring-layer;
  }
</style>
