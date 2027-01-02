<script lang="ts">
  import { resolve } from '$app/paths';
  import type { SearchPanelLinkProps } from './SearchPanelLinkProps.ts';

  const { link, target, detail, glyph, children, action }: SearchPanelLinkProps =
    $props();
</script>

<div class={['trakt-search-panel-link', { 'has-action': action }]}>
  <a
    id={target.id}
    class={['search-link-anchor', target.class]}
    href={resolve(link.href)}
    data-sveltekit-replacestate={link.replaceState ? '' : undefined}
  >
    {@render glyph()}
    <span class="search-link-label">
      {@render children()}{#if detail}
        <span class="search-link-detail">{detail}</span>
      {/if}
    </span>
  </a>
  {#if action}
    <span class="search-link-action">{@render action()}</span>
  {/if}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-search-panel-link {
    position: relative;
    margin-inline: var(--ni-neg-10);

    .search-link-anchor {
      @include inherited-link-style;

      display: flex;
      align-items: center;
      gap: var(--gap-s);
      box-sizing: border-box;
      min-height: var(--menu-row-height);
      padding: var(--ni-5) var(--ni-10);
      border-radius: var(--border-radius-l);
      font-size: var(--font-size-text);
      line-height: var(--line-height-text);

      :global(svg) {
        @include control-glyph;

        flex: none;
        color: var(--color-text-help);
      }
    }

    .search-link-label {
      min-width: var(--ni-0);
      overflow-wrap: anywhere;

      :global(b) {
        font-family: var(--font-family-heading);
        font-weight: var(--font-weight-heading);
      }
    }

    // The row's highlight runs under the control, and a long label stops before it.
    &.has-action .search-link-anchor {
      padding-inline-end: var(--ni-36);
    }

    // An icon button's box hangs past its glyph, whose end stands at the row's padding.
    .search-link-action {
      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-end: calc(var(--ni-10) + centred-offset());
      display: grid;
      place-items: center;
    }

    @include row-control-on-hover('.search-link-action');

    .search-link-detail {
      color: var(--color-text-muted);
    }
  }
</style>
