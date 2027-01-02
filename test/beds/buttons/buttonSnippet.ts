import { createRawSnippet } from 'svelte';

export const buttonSnippet = (name: string) =>
  createRawSnippet(() => ({
    render: () => `<button type="button">${name}</button>`,
  }));
