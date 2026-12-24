<script lang="ts">
  import { resolve } from '$app/paths';
  import type { SegmentBarProps } from './SegmentBarProps.ts';

  const { label, current, links, end }: SegmentBarProps = $props();
</script>

<div class="trakt-segment-bar no-wrap">
  {#if current || links.length > 0}
    <nav class="segment-nav" aria-label={label}>
      {#if current}
        <span class="segment-current" aria-current="page">{current}</span>
      {/if}
      {#each links as link, index (link.href)}
        {#if index > 0}
          <span class="segment-slash" aria-hidden="true">/</span>
        {/if}
        <a
          class="segment-link"
          class:ellipsis={index === 0}
          href={resolve(link.href)}
        >{link.label}</a>
      {/each}
    </nav>
  {/if}
  {@render end?.()}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-segment-bar {
    display: flex;
    width: fit-content;
    max-width: 100%;
    box-sizing: border-box;
    overflow: hidden;
    border: var(--border-thickness-xxs) solid var(--color-segment-bar-border);
    border-radius: var(--border-radius-xxs);
    background: var(--color-segment-bar-background);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-segment-bar);
    font-weight: var(--font-weight-heading);
    line-height: var(--line-height-segment-bar);

    .segment-nav {
      display: flex;
      min-width: 0;
    }

    .segment-current {
      flex: none;
      padding-inline: var(--segment-bar-padding-inline);
      background: var(--color-segment-bar-background-current);
      color: var(--color-text-primary);
      font-weight: var(--font-weight-heading-heavy);

      & + .segment-link {
        border-inline-start: var(--border-thickness-xxs) solid
          var(--color-segment-bar-divider);
      }
    }

    // Positioned, so its focus ring can be drawn inside the frame, which clips.
    .segment-link {
      @include tinted-link-style(var(--color-accent));

      position: relative;
      flex: none;
      padding-inline: var(--segment-bar-padding-inline);
      color: var(--color-text-tertiary);

      @include inset-focus-ring;

      &.ellipsis {
        flex: 0 1 auto;
        min-width: 0;
      }
    }

    .segment-slash {
      flex: none;
      margin-inline: var(--segment-bar-slash-margin);
      color: var(--color-segment-bar-slash);
      font-weight: var(--font-weight-heading-light);
    }
  }
</style>
