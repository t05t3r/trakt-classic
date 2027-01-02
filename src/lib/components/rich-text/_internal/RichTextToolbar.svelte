<script lang="ts">
  import { toBlockedState } from '#lib/components/buttons/toBlockedState.ts';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { Toolbar } from 'bits-ui';
  import type { RichTextToolbarProps } from './RichTextToolbarProps.ts';
  import type { ToolbarAction } from './ToolbarAction.ts';
  import { toolbarActions } from './toolbarActions.ts';

  const { toolbarState, isInert, onpress, markdown }: RichTextToolbarProps =
    $props();

  const toggleState = $derived(
    toBlockedState({
      label: m.button_text_markdown(),
      blocked: markdown.blocked,
    }),
  );

  const press = (action: ToolbarAction) => {
    if (!isInert) onpress(action);
  };

  const toggle = () => {
    if (!toggleState.isBlocked) markdown.ontoggle();
  };

  const keepEditorFocus = (event: MouseEvent) => event.preventDefault();
</script>

<Toolbar.Root
  aria-label={m.label_text_formatting()}
  onmousedown={keepEditorFocus}
>
  {#snippet child({ props: rowProps })}
    <div {...rowProps} class="trakt-rich-text-toolbar">
      {#each toolbarActions() as action (action.key)}
        {#if action.key === 'spoiler'}
          <span class="toolbar-divider" aria-hidden="true"></span>
        {/if}
        <Toolbar.Button>
          {#snippet child({ props })}
            <button
              {...props}
              type="button"
              class={['toolbar-tool', { 'is-inert': isInert }]}
              aria-label={action.label}
              aria-pressed={toolbarState[action.key]}
              aria-disabled={isInert}
              onclick={() => press(action)}
              {@attach hint(() => ({ content: action.label }))}
            >
              <action.icon class="toolbar-glyph" aria-hidden="true" />
            </button>
          {/snippet}
        </Toolbar.Button>
      {/each}
      <Toolbar.Button>
        {#snippet child({ props })}
          <button
            {...props}
            type="button"
            class={[
              'toolbar-markdown',
              { 'is-blocked': toggleState.isBlocked },
            ]}
            aria-label={toggleState.name}
            aria-pressed={markdown.isOn}
            aria-disabled={toggleState.isBlocked}
            onclick={toggle}
            {@attach hint(() => toggleState.hint)}
          >
            {m.button_text_markdown()}
          </button>
        {/snippet}
      </Toolbar.Button>
    </div>
  {/snippet}
</Toolbar.Root>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-rich-text-toolbar {
    display: flex;
    align-items: center;
    padding-block: var(--ni-5) var(--ni-9);
    padding-inline: var(--ni-10);

    .toolbar-divider {
      flex: none;
      width: var(--ni-1);
      height: var(--ni-18);
      margin-inline: var(--ni-5);
      background: var(--color-control-border);
    }

    .toolbar-tool {
      @include button-reset;
      @include icon-control;

      // Narrower only where the row lacks room, as in a reply's edit on a phone.
      flex-shrink: 1;
      min-width: var(--ni-24);
      color: var(--color-text-help);

      :global(.toolbar-glyph) {
        @include control-glyph;
      }

      &.is-inert {
        @include blocked-control;
      }

      &:not(.is-inert) {
        @include for-mouse {
          &:hover {
            background: var(--color-menu-fill-raised);
            color: var(--color-text-primary);
          }
        }
      }

      &[aria-pressed='true'] :global(.toolbar-glyph) {
        color: var(--color-toggle-selected);
      }
    }

    .toolbar-markdown {
      @include button-reset;
      @include control-fade;
      @include heavy-heading-font;

      height: var(--icon-button-size);
      margin-inline-start: auto;
      padding-inline: var(--ni-8);
      border-radius: var(--border-radius-l);
      font-size: var(--font-size-text-small);
      color: var(--color-text-help);

      &[aria-pressed='true'] {
        background: var(--color-menu-fill-raised);
        color: var(--color-text-primary);
      }

      &.is-blocked {
        @include blocked-control;
      }

      &:not(.is-blocked) {
        @include for-mouse {
          &:hover {
            color: var(--color-text-primary);
          }
        }
      }
    }
  }
</style>
