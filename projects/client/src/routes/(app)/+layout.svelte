<script lang="ts">
  import HintHost from '$lib/components/tooltip/HintHost.svelte';
  import AuthProvider from '$lib/features/auth/AuthProvider.svelte';
  import SearchProvider from '$lib/features/search/SearchProvider.svelte';
  import AccountBox from '$lib/sections/errors/AccountBox.svelte';
  import Footer from '$lib/sections/footer/Footer.svelte';
  import Navbar from '$lib/sections/navbar/Navbar.svelte';
  import ToastRegion from '$lib/sections/navbar/ToastRegion.svelte';

  const { children, data } = $props();
</script>

<AuthProvider auth={data.auth}>
  {#snippet failed(failure)}
    <AccountBox {...failure} />
  {/snippet}
  <SearchProvider>
    <div class="trakt-app-frame">
      <Navbar />
      <ToastRegion />
      <main class="app-main">
        {@render children()}
      </main>
      <Footer />
    </div>
  </SearchProvider>
  <HintHost />
</AuthProvider>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  /* On a page shorter than the viewport, the footer sits at its bottom. */
  .trakt-app-frame {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;

    /* Page content paints under the fixed header whatever its own z-index. */
    .app-main {
      flex-grow: 1;
      isolation: isolate;

      @include fallback-focus-target;
    }

    /* Only an error page grows to fill the main area, so no other page's flow changes. */
    .app-main:has(> :global(.trakt-error-page)) {
      display: flex;
      flex-direction: column;
    }
  }
</style>
