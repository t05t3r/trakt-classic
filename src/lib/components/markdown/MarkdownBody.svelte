<script lang="ts">
  import { resolve } from '$app/paths';
  import type { MarkdownNode } from './_internal/MarkdownNode.ts';
  import { toMarkdownNodes } from './_internal/toMarkdownNodes.ts';
  import type { MarkdownBodyProps } from './MarkdownBodyProps.ts';
  import SpoilerReveal from './SpoilerReveal.svelte';

  const { markdown, isRevealed = false, toOwnPath }: MarkdownBodyProps =
    $props();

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
      {const ownPath = $derived(toOwnPath?.(node.href))}
      {#if ownPath}
        <a class="markdown-link markdown-own-link" href={resolve(ownPath)}>
          {@render renderNodes(node.children)}
        </a>
      {:else}
        <a
          class="markdown-link"
          href={node.href}
          target="_blank"
          rel="external nofollow noopener noreferrer"
        >{@render renderNodes(node.children)}</a>
      {/if}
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
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-markdown-body {
    // The fixed navbar's room and the focus ring's, where the browser scrolls up to the focus.
    :global(:focus) {
      scroll-margin-block-start: calc(
        var(--header-height) + var(--focus-ring-room)
      );
    }

    .markdown-block {
      @include markdown-block-gap;
    }

    .markdown-quote {
      @include quote-style;
    }

    // A mention has a link's look, though it leads nowhere.
    .markdown-link,
    .markdown-mention {
      @include content-link-style;
    }

    // The text sets a title in italics; its link stands upright.
    .markdown-own-link em {
      font-style: normal;
    }
  }
</style>
