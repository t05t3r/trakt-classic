<script lang="ts">
  import AccentButton from '#lib/components/buttons/AccentButton.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconCirclePlus from '@tabler/icons-svelte/icons/circle-plus';
  import { useCommentForms } from '../commentForms.ts';
  import type { CommentFacts } from '../stores/useCommentFacts.ts';

  let {
    facts,
    element = $bindable(),
  }: {
    // Inert until they are known.
    facts: CommentFacts | undefined;
    // The button, which takes the focus of the last card once it is deleted.
    element: HTMLElement | undefined;
  } = $props();

  const POST = { kind: 'post' } as const;

  const { isOpen, opener, toggle } = useCommentForms();
</script>

<AccentButton
  label={m.button_text_add_comment()}
  blocked={facts?.commentingBlocked ?? true}
  aria-expanded={$isOpen(POST)}
  onclick={() => toggle(POST)}
  {@attach opener(POST)}
  {@attach (button) => void (element = button)}
>
  {#snippet glyph()}<IconCirclePlus />{/snippet}
</AccentButton>
