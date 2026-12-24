<script lang="ts">
  import MarkdownBody from '$lib/components/markdown/MarkdownBody.svelte';
  import ClampedText from '$lib/components/text/ClampedText.svelte';
  import ContainerPage from '$lib/sections/layout/ContainerPage.svelte';

  const { text }: { text: string } = $props();
</script>

<div class="trakt-list-description">
  <ContainerPage>
    <div class="list-description-text">
      <ClampedText>
        <MarkdownBody markdown={text} />
      </ClampedText>
    </div>
  </ContainerPage>
</div>

<style lang="scss">
  .trakt-list-description {
    --clamp-shade-color: var(--color-surface-list-description);

    background: var(--color-surface-list-description);
    color: var(--color-text-primary);
    font-size: var(--font-size-small);
    line-height: var(--line-height-text);

    .list-description-text {
      padding-block: var(--ni-10);

      // The page's text size, set on every paragraph, would beat the size it inherits.
      :global(p) {
        font-size: inherit;
      }
    }
  }
</style>
