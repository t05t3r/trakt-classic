<script lang="ts" generics="T extends Record<string, unknown>">
  import { Dialog } from 'bits-ui';
  import type { Component } from 'svelte';

  type DialogHostProps = { content: Component<T>; contentProps: T };

  const { content: Content, contentProps }: DialogHostProps = $props();

  let isOpen = $state(true);
</script>

<Dialog.Root bind:open={isOpen}>
  <Dialog.Content aria-label="Dialog">
    <Content {...contentProps} />
  </Dialog.Content>
</Dialog.Root>
