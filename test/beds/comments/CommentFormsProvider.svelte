<script lang="ts" generics="T extends Record<string, unknown>">
  import { createCommentForms } from '#lib/features/comments/commentForms.ts';
  import type { Component } from 'svelte';

  const {
    component: Below,
    componentProps,
  }: {
    component: Component<T>;
    componentProps: T;
  } = $props();

  createCommentForms();
</script>

<Below {...componentProps} />
