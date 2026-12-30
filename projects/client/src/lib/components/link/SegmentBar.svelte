<script lang="ts">
  import { resolve } from '$app/paths';
  import type { SegmentBarProps } from './SegmentBarProps.ts';

  const {
    label,
    current,
    currentAs = 'page',
    links,
    end,
  }: SegmentBarProps = $props();
</script>

<div class="trakt-segment-bar no-wrap">
  {#if current || links.length > 0}
    <nav class="segment-nav" aria-label={label}>
      {#if current}
        <span class="segment-current ellipsis" aria-current={currentAs}>{current}</span>
      {/if}
      <!-- Keyed by place: a plain segment has no address, and two labels can be equal. -->
      {#each links as link, index (index)}
        {#if index > 0}
          <span class="segment-slash" aria-hidden="true">/</span>
        {/if}
        {#if link.href}
          <a
            class="segment-part segment-link"
            class:ellipsis={index === 0}
            href={resolve(link.href)}
          >{link.label}</a>
        {:else}
          <span class="segment-part" class:ellipsis={index === 0}>{link.label}</span>
        {/if}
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

    // Past the bar's width, the first two columns share the room left evenly, so a short one stays whole.
    .segment-nav {
      display: grid;
      grid-auto-flow: column;
      grid-template-columns: repeat(2, minmax(0, max-content));
      grid-auto-columns: max-content;
      min-width: 0;
    }

    .segment-current {
      padding-inline: var(--segment-bar-padding-inline);
      background: var(--color-segment-bar-background-current);
      color: var(--color-text-primary);
      font-weight: var(--font-weight-heading-heavy);

      & + .segment-part {
        border-inline-start: var(--border-thickness-xxs) solid
          var(--color-segment-bar-divider);
      }
    }

    .segment-part {
      padding-inline: var(--segment-bar-padding-inline);
      color: var(--color-text-tertiary);

      // On the parts, not the slash, whose grid column cannot take less than no width.
      &:not(:last-child) {
        margin-inline-end: var(--segment-bar-slash-margin);
      }
    }

    // Positioned, so its focus ring can be drawn inside the frame, which clips.
    .segment-link {
      @include tinted-link-style(var(--color-accent));

      position: relative;

      @include inset-focus-ring;
    }

    .segment-slash {
      color: var(--color-segment-bar-slash);
      font-weight: var(--font-weight-heading-light);

      & + .segment-part {
        margin-inline-start: var(--segment-bar-slash-margin);
      }
    }
  }
</style>
