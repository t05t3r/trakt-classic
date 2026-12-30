import { createRawSnippet } from 'svelte';

export const paragraphSnippet = (text: string) =>
  createRawSnippet(() => ({
    render: () => `<p>${text}</p>`,
  }));
