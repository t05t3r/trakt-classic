<script lang="ts">
  import TextFilterPopover from '$lib/components/forms/TextFilterPopover.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import type { TermsParam } from '$lib/features/view-params/stores/useTermsParam.ts';

  const { terms }: { terms: TermsParam } = $props();

  const term = $derived(terms.term);
</script>

<TextFilterPopover
  label={m.label_title_filter()}
  help={m.text_title_filter_help()}
  value={$term}
  onApply={terms.set}
/>
