<script lang="ts">
  import MessageWithLink from '$lib/components/link/MessageWithLink.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
</script>

<MessageWithLink
  message={m.text_trakt_disclaimer({ app: m.text_app_name() })}
  href="https://trakt.tv"
/>
