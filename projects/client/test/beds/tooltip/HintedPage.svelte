<script lang="ts">
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
</script>

<p {@attach hint(() => ({ content: 'The whole page' }))}>Page</p>
