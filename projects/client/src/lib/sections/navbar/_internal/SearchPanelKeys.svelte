<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import IconArrowDown from '@tabler/icons-svelte/icons/arrow-down';
  import IconArrowLeft from '@tabler/icons-svelte/icons/arrow-left';
  import IconArrowRight from '@tabler/icons-svelte/icons/arrow-right';
  import IconArrowUp from '@tabler/icons-svelte/icons/arrow-up';
  import IconBackspace from '@tabler/icons-svelte/icons/backspace';
  import IconCornerDownLeft from '@tabler/icons-svelte/icons/corner-down-left';
  import { Dialog } from 'bits-ui';

  // Drawn as its glyph when it has one, which the name then names.
  type Key = { id: string; name: string; glyph?: typeof IconArrowUp };
  type KeyHint = { id: string; keys: ReadonlyArray<Key>; label: string };

  const { hasColumns }: { hasColumns: boolean } = $props();

  // Only the label; either modifier opens a new tab on every platform.
  const isApple = /^(Mac|iP)/.test(navigator.platform);

  const ENTER: Key = {
    id: 'enter',
    name: m.text_key_enter(),
    glyph: IconCornerDownLeft,
  };
  const MODIFIER: Key = {
    id: 'modifier',
    name: isApple ? m.text_key_command() : m.text_key_control(),
  };
  const COLUMN_HINT: KeyHint = {
    id: 'column',
    keys: [
      { id: 'left', name: m.text_key_left(), glyph: IconArrowLeft },
      { id: 'right', name: m.text_key_right(), glyph: IconArrowRight },
    ],
    label: m.text_search_panel_hint_column(),
  };

  const CLOSE_HINT: KeyHint = {
    id: 'close',
    keys: [{ id: 'escape', name: m.text_key_escape() }],
    label: m.button_label_close(),
  };

  const hints: ReadonlyArray<KeyHint> = $derived([
    {
      id: 'move',
      keys: [
        { id: 'up', name: m.text_key_up(), glyph: IconArrowUp },
        { id: 'down', name: m.text_key_down(), glyph: IconArrowDown },
      ],
      label: m.text_search_panel_hint_move(),
    },
    ...(hasColumns ? [COLUMN_HINT] : []),
    { id: 'open', keys: [ENTER], label: m.text_search_panel_hint_open() },
    {
      id: 'new-tab',
      keys: [MODIFIER, ENTER],
      label: m.text_search_panel_hint_new_tab(),
    },
    {
      id: 'remove-recent',
      keys: [
        { id: 'backspace', name: m.text_key_backspace(), glyph: IconBackspace },
      ],
      label: m.text_search_panel_hint_remove_recent(),
    },
  ]);
</script>

{#snippet content({ keys, label }: KeyHint)}
  {#each keys as { id, name, glyph: Glyph } (id)}
    <kbd class="key-hint-key">
      {#if Glyph}
        <Glyph role="img" aria-label={name} />
      {:else}
        {name}
      {/if}
    </kbd>
  {/each}
  <span class="key-hint-label">{label}</span>
{/snippet}

<ul class="trakt-search-panel-keys" role="list">
  {#each hints as hint (hint.id)}
    <li class="key-hint">{@render content(hint)}</li>
  {/each}
  <li class="key-hint-close">
    <Dialog.Close class="key-hint">{@render content(CLOSE_HINT)}</Dialog.Close>
  </li>
</ul>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-search-panel-keys {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-m);
    // The panel's own padding, taken back so the rule runs its whole width to its end.
    margin-block: var(--gap-m) var(--ni-neg-15);
    margin-inline: var(--ni-neg-30);
    padding: var(--ni-10) var(--modal-padding-inline);
    border-block-start: var(--border-thickness-xxs) solid var(--color-border);
    list-style: none;

    // The close button takes it too, which bits-ui draws.
    :global(.key-hint) {
      display: inline-flex;
      align-items: center;
      gap: var(--ni-4);
    }

    .key-hint-close {
      display: flex;
      margin-inline-start: auto;

      // The ring's room, taken back so the button moves nothing around it.
      :global(.key-hint) {
        margin: var(--ni-neg-5) var(--ni-neg-6);
        padding: var(--ni-5) var(--ni-6);
        border: none;
        background: none;
        cursor: pointer;
      }

      @include for-mouse {
        &:hover .key-hint-label {
          color: var(--color-text-primary);
        }
      }
    }

    .key-hint-key {
      @include label-font;

      display: inline-grid;
      place-items: center;
      box-sizing: border-box;
      min-width: var(--search-panel-key-size);
      height: var(--search-panel-key-size);
      padding-inline: var(--ni-4);
      border: var(--border-thickness-xxs) solid var(--color-border);
      border-radius: var(--border-radius-xs);
      background: var(--color-surface-menu);
      color: var(--color-text-tertiary);
      line-height: 1;

      :global(svg) {
        width: var(--ni-12);
        height: var(--ni-12);
        stroke-width: var(--icon-stroke-chrome);
      }
    }

    .key-hint-label {
      margin-inline-start: var(--ni-2);
      color: var(--color-text-help);
      font-size: var(--font-size-small);
      transition: color var(--transition-default);
    }
  }
</style>
