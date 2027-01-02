<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import IconBrandYoutube from '@tabler/icons-svelte/icons/brand-youtube';

  const { trailer }: { trailer: HttpsUrl | Nil } = $props();
</script>

{#if trailer}
  <div class="trakt-trailer-chip">
    <p class="trailer-title">{m.text_videos_title()}</p>
    <a class="trailer-link" href={trailer} target="_blank" rel="external noopener">
      <IconBrandYoutube class="trailer-glyph" aria-hidden="true" />
      {m.button_text_trailer()}
    </a>
  </div>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-trailer-chip {
    .trailer-title {
      @include muted-heading-label;

      margin: var(--ni-0) var(--ni-0) var(--ni-2);
    }

    .trailer-link {
      @include external-chip;

      display: inline-flex;
      gap: var(--ni-6);
      align-items: center;
      margin-block: var(--ni-0) var(--ni-10);
      margin-inline: var(--ni-0) var(--ni-10);
      padding-inline: var(--ni-10) var(--dropdown-padding-inline);
    }

    :global(.trailer-glyph) {
      @include control-glyph;
    }
  }
</style>
