<script lang="ts">
  import { resolve } from '$app/paths';
  import MenuCheckboxRow from '#lib/components/menus/MenuCheckboxRow.svelte';
  import MenuRow from '#lib/components/menus/MenuRow.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconChevronRight from '@tabler/icons-svelte/icons/chevron-right';
  import type { ListMenuRowProps } from './ListMenuRowProps.ts';

  const { name, icon: Glyph, href, isOn, add, remove }: ListMenuRowProps =
    $props();

  const arrowLabel = $derived(m.link_label_list_new_tab({ name }));

  const toggle = () => {
    if (isOn === undefined) return;

    if (isOn) remove();
    else add();
  };
</script>

{#snippet glyph()}<Glyph />{/snippet}

<li class="trakt-list-menu-row">
  {#if isOn === null}
    <MenuRow {glyph}>{name}</MenuRow>
  {:else}
    <MenuCheckboxRow checked={isOn ?? 'unknown'} onToggle={toggle} {glyph}>
      {name}
    </MenuCheckboxRow>
  {/if}
  <a
    class="list-menu-row-arrow"
    href={resolve(href)}
    target="_blank"
    rel="noopener"
    aria-label={arrowLabel}
    {@attach hint(() => ({ content: arrowLabel }))}
  >
    <IconChevronRight class="trakt-icon-directional" aria-hidden="true" />
  </a>
</li>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-list-menu-row {
    // How far the arrow reaches into the row, and a gap.
    --menu-row-end-room: var(--ni-38);

    position: relative;

    // Here too, so the row keeps its fill while the pointer is on the arrow.
    @include for-mouse {
      &:hover {
        --menu-row-fill: var(--color-menu-fill-raised);
      }
    }

    .list-menu-row-arrow {
      @include icon-control;

      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-end: var(--ni-8);
      margin-block: auto;
      color: var(--color-text-help);

      :global(svg) {
        @include control-glyph;
      }

      // White alone, since the row's own fill stands behind it.
      @include for-mouse {
        &:hover {
          color: var(--color-text-primary);
        }
      }
    }
  }
</style>
