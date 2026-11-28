<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';

  const { title }: { title: string } = $props();
</script>

<svelte:head>
  <title>{m.page_title_document({ title, app: m.text_app_name() })}</title>
</svelte:head>
