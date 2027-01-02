<script lang="ts" generics="K extends string">
  import { hasShortcutModifier } from '#lib/utils/events/hasShortcutModifier.ts';
  import { toRovingIndex } from '#lib/utils/events/toRovingIndex.ts';
  import type { ButtonTabsProps } from './_internal/ButtonTabsProps.ts';

  const { label, tabs, value, onValueChange, children }: ButtonTabsProps<K> =
    $props();

  const id = $props.id();
  const panelId = `${id}-panel`;
  const tabId = (index: number) => `${id}-tab-${index}`;
  // An unknown value still shows a tab, so the panel keeps a pane and a name.
  const shownIndex = $derived(
    Math.max(tabs.findIndex((tab) => tab.value === value), 0),
  );
  const shown = $derived(tabs.at(shownIndex));

  const onKeydown = (
    event: KeyboardEvent & { currentTarget: HTMLButtonElement },
    from: number,
  ) => {
    if (hasShortcutModifier(event)) return;

    const isRtl = event.currentTarget.matches(':dir(rtl)');
    const target = toRovingIndex({
      key: event.key,
      from,
      count: tabs.length,
      isRtl,
    });
    if (target === undefined) return;

    const tab = tabs.at(target);
    if (!tab) return;

    event.preventDefault();
    // value lags a burst, so a target equal to it still passes on.
    onValueChange(tab.value);
    document.getElementById(tabId(target))?.focus();
  };
</script>

<div class="trakt-button-tabs">
  <div class="button-tab-list" role="tablist" aria-label={label}>
    {#each tabs as tab, index (tab.value)}
      <button
        type="button"
        class="button-tab"
        role="tab"
        id={tabId(index)}
        aria-selected={index === shownIndex}
        aria-controls={panelId}
        tabindex={index === shownIndex ? 0 : -1}
        onclick={() => onValueChange(tab.value)}
        onkeydown={(event) => onKeydown(event, index)}
      >
        {tab.label}
      </button>
    {/each}
  </div>

  <div
    role="tabpanel"
    id={panelId}
    aria-labelledby={shown ? tabId(shownIndex) : undefined}
  >
    {#if shown}
      {@render children()}
    {/if}
  </div>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-button-tabs {
    .button-tab-list {
      display: flex;
      flex-wrap: wrap;
      gap: var(--gap-xs);
    }

    .button-tab {
      @include control-box;
      @include control-fade;
      @include control-font;

      padding-inline: var(--dropdown-padding-inline);
      color: var(--color-text-primary);
      cursor: pointer;

      @include for-mouse {
        &:hover {
          @include control-box-raised;
        }
      }
    }

    .button-tab[aria-selected='true'] {
      border-color: transparent;
      background: var(--color-accent);

      @include for-mouse {
        &:hover {
          background: var(--color-accent-hover);
        }
      }
    }
  }
</style>
