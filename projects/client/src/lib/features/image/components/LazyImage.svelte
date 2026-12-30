<script lang="ts">
  import { INTRINSIC_SIZES } from '$lib/features/image/INTRINSIC_SIZES.ts';
  import { isPlaceholder } from '$lib/features/image/isPlaceholder.ts';
  import { PLACEHOLDERS } from '$lib/features/image/placeholders.ts';
  import { trackImageLoaded } from '$lib/utils/image/trackImageLoaded.ts';
  import type { LazyImageProps } from './_internal/LazyImageProps.ts';

  const { src, alt, kind, loading = 'lazy', animate = true }: LazyImageProps = $props();

  let pending = $state(false);
  let failed = $state(false);

  const fadeDuration = $derived(animate ? 'var(--transition-duration-short)' : '0ms');
  const { width, height } = $derived(INTRINSIC_SIZES[kind]);
  const image = $derived(src && !isPlaceholder(src) ? src : undefined);
  const hasFigure = $derived(kind === 'person' && (!image || failed));
</script>

<div
  class="trakt-lazy-image"
  data-kind={kind}
  class:is-pending={pending}
  class:is-failed={failed}
  class:has-figure={hasFigure}
  style="--lazy-image-fade-duration: {fadeDuration}"
>
  {#if kind === 'person'}
    <svg class="placeholder" viewBox="0 0 {width} {height}" aria-hidden="true">
      {#if hasFigure}
        <circle cx="59" cy="76" r="27" />
        <path d="M12 177c0-41 19-62 47-62s47 21 47 62z" />
      {/if}
    </svg>
  {:else if kind === 'poster'}
    <!-- Drawn here, not from its file, so a page can set its colours. -->
    <svg
      class="placeholder"
      viewBox="0 0 {width} {height}"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <svg x="102" y="177" width="96" height="96" viewBox="0 0 24 24">
        <path d="M15 8h.01" />
        <path
          d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12"
        />
        <path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" />
        <path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" />
      </svg>
    </svg>
  {:else}
    <img
      class="placeholder"
      src={PLACEHOLDERS[kind]}
      alt=""
      aria-hidden="true"
      {width}
      {height}
    />
  {/if}
  {#if image}
    <img
      class="image"
      src={image}
      {alt}
      {width}
      {height}
      {loading}
      decoding="async"
      {@attach trackImageLoaded({
        src: image,
        onPending: (isPending) => (pending = isPending),
        onFailed: (isFailed) => (failed = isFailed),
      })}
    />
    {#if pending}
      <span class="loading-indicator" aria-hidden="true"></span>
    {/if}
  {/if}
</div>

<style lang="scss">
  .trakt-lazy-image {
    position: relative;
    overflow: hidden;

    .placeholder {
      display: block;
      width: 100%;
      height: auto;
      object-fit: cover;
    }

    &[data-kind='poster'] .placeholder,
    &[data-kind='person'] .placeholder {
      aspect-ratio: var(--aspect-poster);
    }

    &[data-kind='fanart'] .placeholder {
      aspect-ratio: var(--aspect-fanart);
    }

    &[data-kind='avatar'] .placeholder {
      aspect-ratio: 1 / 1;
    }

    &[data-kind='poster'] .placeholder {
      background: var(--color-poster-placeholder);
      fill: none;
      stroke: var(--color-poster-placeholder-glyph);
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-width: var(--icon-stroke-badge);
    }

    &[data-kind='person'] .placeholder {
      background: var(--color-photo-fill);
      fill: var(--color-surface-raised);
    }

    &.has-figure .placeholder {
      background: var(--color-surface-sunken);
    }

    .image {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity var(--lazy-image-fade-duration) ease-in-out;
    }

    /* It hides at once, so the fade runs only as the image comes in. */
    &.is-pending .image {
      opacity: 0;
      transition: none;
    }

    &.is-failed .image {
      display: none;
    }

    .loading-indicator {
      position: absolute;
      inset: 0;
      background: var(--color-overlay-dark-50);
    }
  }
</style>
