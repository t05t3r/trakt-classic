<script lang="ts">
  import { resolve } from '$app/paths';
  import * as m from '#lib/features/i18n/messages.ts';
  import PageTitle from '#lib/sections/layout/PageTitle.svelte';
  import type { ErrorPageProps } from './_internal/ErrorPageProps.ts';

  const {
    frame,
    status,
    help,
    retry,
    homeHref,
  }: ErrorPageProps = $props();

  type ErrorCopy = { title: () => string; help: () => string };

  const COPY: ReadonlyMap<number, ErrorCopy> = new Map([
    [404, {
      title: m.error_text_not_found_title,
      help: m.error_text_not_found_help,
    }],
    [429, {
      title: m.error_text_rate_limited_title,
      help: m.error_text_rate_limited_help,
    }],
  ]);
  const GENERIC_COPY: ErrorCopy = {
    title: m.error_text_generic_title,
    help: m.error_text_generic_help,
  };

  const copy = $derived(
    status === undefined ? GENERIC_COPY : COPY.get(status) ?? GENERIC_COPY,
  );
  const title = $derived(copy.title());
  const helpLine = $derived(help ?? copy.help());
  const action = $derived(
    retry
      ? { label: m.button_text_retry(), run: retry }
      : {
        label: m.button_text_reload(),
        run: () => window.location.reload(),
      },
  );
  // A missing page stays missing, however often it is asked for.
  const hasAction = $derived(status !== 404);
</script>

<PageTitle {title} />

<section
  class="trakt-error-page"
  data-frame={frame}
  aria-labelledby="error-page-title"
>
  <div class="error-page-head">
    {#if status !== undefined}
      <div class="error-page-status" aria-hidden="true">{status}</div>
    {/if}
    <h1 id="error-page-title">{title}</h1>
  </div>
  <div class="error-page-body">
    <p class="error-page-help">{helpLine}</p>
    <div class="error-page-actions">
      {#if hasAction}
        <button type="button" class="error-page-button" onclick={() => action.run()}>
          <span class="bold">{action.label}</span>
        </button>
      {/if}
      {#if homeHref}
        <a
          class="error-page-link"
          data-variant={hasAction ? 'text' : 'primary'}
          href={resolve(homeHref)}
        >
          <span class="bold">{m.button_text_go_to_dashboard()}</span>
        </a>
      {/if}
    </div>
  </div>
</section>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // Classic's 404 splits at its vertical middle: the status above, the way out below.
  .trakt-error-page {
    display: flex;
    flex-direction: column;
    background: var(--color-background);
    text-align: center;

    &[data-frame='shell'] {
      flex-grow: 1;
      padding-block-start: var(--header-height);
    }

    &[data-frame='bare'] {
      min-height: var(--page-min-height);
    }

    .error-page-head,
    .error-page-body {
      flex: 1 1 0;
      box-sizing: border-box;
      width: var(--error-page-fluid-width);
      max-width: var(--error-page-width);
      margin-inline: auto;
    }

    .error-page-head {
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }

    .error-page-body {
      border-block-start: var(--border-thickness-xxs) solid
        var(--color-border-strong);
    }

    .error-page-status,
    h1 {
      font-family: var(--font-family-heading);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);
    }

    .error-page-status {
      font-size: var(--font-size-error-status);
    }

    h1 {
      margin-block: var(--ni-20) var(--ni-30);
      font-size: var(--font-size-error-title);
    }

    .error-page-help {
      margin-block: var(--ni-30);
      font-family: var(--font-family-body);
      font-size: var(--font-size-error-help);
      line-height: var(--line-height-text);
    }

    .error-page-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: var(--ni-20);
    }

    .error-page-button,
    .error-page-link[data-variant='primary'] {
      @include accent-button;
    }

    .error-page-link[data-variant='text'] {
      @include content-link-style;

      font-size: var(--font-size-button);
    }
  }
</style>
