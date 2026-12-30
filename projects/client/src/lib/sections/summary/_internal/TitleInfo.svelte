<script lang="ts">
  import SummaryInfo from '$lib/sections/summary/SummaryInfo.svelte';
  import SummaryPosterImage from './SummaryPosterImage.svelte';
  import type { TitleInfoProps } from './TitleInfoProps.ts';

  const { poster, links, ...info }: TitleInfoProps = $props();
</script>

{#snippet art()}
  <SummaryPosterImage {...poster} class="sidebar-poster" loading="eager" />
{/snippet}

{#snippet aside()}
  {#if links.length > 0}
    <ul class="trakt-title-info-links" role="list">
      {#each links as link (link.key)}
        <li>
          <a
            class="external-link"
            href={link.href}
            target="_blank"
            rel="external noopener"
          >
            {link.label}
          </a>
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}

<SummaryInfo {...info} {art} {aside} />

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-title-info-links {
    display: flex;
    flex-wrap: wrap;
    margin-block: var(--ni-8);
    margin-inline-start: var(--ni-neg-6);
    padding: var(--ni-0) var(--ni-0) var(--ni-6);
    list-style: none;

    .external-link {
      display: inline-block;
      margin-block-start: var(--ni-6);
      margin-inline-start: var(--ni-6);
      padding: var(--ni-3) var(--ni-5);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-small);
      font-weight: var(--font-weight-heading-light);

      @include external-chip;
    }
  }
</style>
