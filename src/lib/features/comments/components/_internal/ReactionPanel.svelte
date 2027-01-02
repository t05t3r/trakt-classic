<script lang="ts">
  import IconButton from '#lib/components/buttons/IconButton.svelte';
  import Popover from '#lib/components/menus/Popover.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import type { ReactionType } from '#lib/requests/models/ReactionType.ts';
  import { useMedia } from '#lib/stores/css/useMedia.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import IconMoodPlus from '@tabler/icons-svelte/icons/mood-plus';
  import IconX from '@tabler/icons-svelte/icons/x';
  import { tick } from 'svelte';
  import type { ReactionPanelProps } from './ReactionPanelProps.ts';

  const {
    title,
    heading,
    hint,
    trigger,
    anchor,
    row,
    onpick,
    children,
  }: ReactionPanelProps = $props();

  let open = $state(false);

  // Nearly as wide as a phone's screen, so there it ends where the row does.
  const isPhone = useMedia(WELL_KNOWN_MEDIA_QUERY.mobile);

  // The focus is back on the trigger before the pick can take that trigger away.
  const pick = async (kind: ReactionType) => {
    open = false;
    await tick();
    onpick(kind);
  };
</script>

<Popover
  label={title}
  {trigger}
  anchor={$isPhone ? row : anchor}
  side="top"
  align={$isPhone ? 'end' : 'start'}
  variant="flush"
  width="var(--reaction-panel-width)"
  bind:open
>
  <div class="trakt-reaction-panel">
    <header class="reaction-panel-head">
      <p class="reaction-panel-title">
        <IconMoodPlus aria-hidden="true" />
        {title}
      </p>
      <p class="reaction-panel-heading">{heading}</p>
      <div class="reaction-panel-close">
        <IconButton
          label={m.button_label_close()}
          icon={IconX}
          onclick={() => (open = false)}
        />
      </div>
    </header>
    {@render children(pick)}
    <p class="reaction-panel-foot">{hint}</p>
  </div>
</Popover>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-reaction-panel {
    .reaction-panel-head {
      position: relative;
      padding-block: var(--ni-15) var(--ni-14);
      padding-inline: var(--ni-16);
      border-block-end: var(--border-thickness-xxs) solid var(--divider-rule);
    }

    .reaction-panel-title,
    .reaction-panel-heading,
    .reaction-panel-foot {
      margin: var(--ni-0);
    }

    .reaction-panel-title {
      display: flex;
      gap: var(--ni-4);
      align-items: center;
      color: var(--color-count);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-text-small);
      font-weight: var(--font-weight-heading);
      line-height: var(--ni-16);
      letter-spacing: var(--ni-1);
      text-transform: uppercase;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    .reaction-panel-heading {
      @include heavy-heading-font;

      margin-block-start: var(--ni-2);
      color: var(--color-text-primary);
      font-size: var(--font-size-card-title);
      line-height: var(--ni-20);
    }

    .reaction-panel-close {
      position: absolute;
      inset-block-start: var(--ni-7);
      inset-inline-end: var(--ni-8);
    }

    .reaction-panel-foot {
      padding: var(--ni-10) var(--ni-16);
      border-block-start: var(--border-thickness-xxs) solid var(--divider-rule);
      color: var(--color-text-help);
      font-size: var(--font-size-text-small);
      line-height: var(--line-height-text);
    }
  }
</style>
