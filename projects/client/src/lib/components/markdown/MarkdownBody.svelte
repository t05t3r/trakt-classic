<script lang="ts">
  import type { MarkdownNode } from './_internal/MarkdownNode.ts';
  import { toMarkdownNodes } from './_internal/toMarkdownNodes.ts';
  import SpoilerReveal from './SpoilerReveal.svelte';

  const { markdown, isRevealed = false }: {
    markdown: string;
    // Shows every spoiler, with no button.
    isRevealed?: boolean;
  } = $props();

  const nodes = $derived(toMarkdownNodes(markdown));

  let shownPassages: ReadonlySet<number> = $state.raw(new Set());

  const showPassage = (passage: number) => {
    shownPassages = new Set([...shownPassages, passage]);
  };
</script>

{#snippet renderNodes(list: ReadonlyArray<MarkdownNode>)}
  {#each list as node, index (index)}
    {#if node.kind === 'paragraph'}
      <p class="markdown-block">{@render renderNodes(node.children)}</p>
    {:else if node.kind === 'quote'}
      <blockquote class="markdown-block markdown-quote">
        {@render renderNodes(node.children)}
      </blockquote>
    {:else if node.kind === 'list'}
      <svelte:element this={node.ordered ? 'ol' : 'ul'} class="markdown-block">
        {@render renderNodes(node.children)}
      </svelte:element>
    {:else if node.kind === 'listItem'}
      <li>{@render renderNodes(node.children)}</li>
    {:else if node.kind === 'strong'}
      <strong>{@render renderNodes(node.children)}</strong>
    {:else if node.kind === 'emphasis'}
      <em>{@render renderNodes(node.children)}</em>
    {:else if node.kind === 'strikethrough'}
      <del>{@render renderNodes(node.children)}</del>
    {:else if node.kind === 'link'}
      <a
        class="markdown-link"
        href={node.href}
        target="_blank"
        rel="external nofollow noopener noreferrer"
      >{@render renderNodes(node.children)}</a>
    {:else if node.kind === 'spoiler'}
      <SpoilerReveal
        display="inline"
        revealed={isRevealed || shownPassages.has(node.passage)}
        onreveal={() => showPassage(node.passage)}
      >
        {@render renderNodes(node.children)}
      </SpoilerReveal>
    {:else if node.kind === 'mention'}
      <span class="markdown-mention">{node.text}</span>
    {:else if node.kind === 'break'}
      <br />
    {:else}
      {node.text}
    {/if}
  {/each}
{/snippet}

<div class="trakt-markdown-body">
  {@render renderNodes(nodes)}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-markdown-body {
    // The ring's room, where the browser scrolls to the focus, and the fixed navbar's.
    :global(:focus) {
      scroll-margin-block: calc(var(--header-height) + var(--ni-4)) var(--ni-4);
    }

    .markdown-block {
      margin-block: var(--ni-0) var(--ni-10);

      &:last-child {
        margin-block-end: var(--ni-0);
      }
    }

    .markdown-quote {
      margin-inline: var(--ni-0);
      padding-inline-start: var(--ni-10);
      border-inline-start: var(--border-thickness-xs) solid
        var(--color-border-strong);
    }

    // A mention has a link's look, though it leads nowhere.
    .markdown-link,
    .markdown-mention {
      @include content-link-style;
    }
  }
</style>
