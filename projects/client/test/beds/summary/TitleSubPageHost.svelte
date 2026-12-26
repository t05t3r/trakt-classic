<script lang="ts">
  import type { Title } from '$lib/features/summary/stores/useTitle.ts';
  import TitleSubPage from '$lib/sections/summary/_internal/TitleSubPage.svelte';

  const { title, current }: { title: Title; current: string } = $props();
</script>

{#snippet content()}
  <p>The content</p>
{/snippet}

<TitleSubPage {title} {current}>
  {#snippet children({ info })}
    {@render info({
      entry: { id: 'comment', label: 'All comments', href: '/comments/1' },
      content,
    })}
  {/snippet}
</TitleSubPage>
