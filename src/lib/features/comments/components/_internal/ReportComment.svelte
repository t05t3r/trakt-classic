<script lang="ts">
  import IconButton from '$lib/components/buttons/IconButton.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconFlag from '@tabler/icons-svelte/icons/flag';
  import type { ReportCommentProps } from './ReportCommentProps.ts';
  import ReportDialog from './ReportDialog.svelte';

  const { id }: ReportCommentProps = $props();

  let isOpen = $state(false);
</script>

<IconButton
  label={m.button_label_report()}
  icon={IconFlag}
  aria-haspopup="dialog"
  aria-expanded={isOpen}
  onclick={() => (isOpen = true)}
/>

{#if isOpen}
  <ReportDialog {id} onClose={() => (isOpen = false)} />
{/if}
