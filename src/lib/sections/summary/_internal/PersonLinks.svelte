<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { shareLink } from '#lib/features/share/shareLink.ts';
  import type { Person } from '#lib/requests/models/Person.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import type { Icon } from '@tabler/icons-svelte';
  import IconBarcode from '@tabler/icons-svelte/icons/barcode';
  import IconBrandInstagram from '@tabler/icons-svelte/icons/brand-instagram';
  import IconBrandWikipedia from '@tabler/icons-svelte/icons/brand-wikipedia';
  import IconShare2 from '@tabler/icons-svelte/icons/share-2';
  import IconWorld from '@tabler/icons-svelte/icons/world';
  import { toExternalLinks } from './toExternalLinks.ts';

  type PersonLink = {
    key: string;
    label: string;
    href: string | Nil;
    // Drawn in place of the label.
    icon?: Icon;
  };

  const { person }: { person: Person } = $props();

  const { external } = UrlBuilder;

  const links: ReadonlyArray<PersonLink> = $derived.by(() => {
    const { homepage, imdb, tmdbId } = person;
    const { wikipedia, instagram, wikidata } = person.social;
    const shared = toExternalLinks({
      type: 'person',
      homepage,
      imdbId: imdb,
      tmdbId,
    });

    return [
      ...shared.map((link) =>
        link.key === 'official' ? { ...link, icon: IconWorld } : link
      ),
      {
        key: 'wikipedia',
        label: m.text_external_wikipedia(),
        href: wikipedia && external.wikipedia(wikipedia),
        icon: IconBrandWikipedia,
      },
      {
        key: 'instagram',
        label: m.text_external_instagram(),
        href: instagram && external.instagram(instagram),
        icon: IconBrandInstagram,
      },
      {
        key: 'wikidata',
        label: m.text_external_wikidata(),
        href: wikidata && external.wikidata(wikidata),
        icon: IconBarcode,
      },
    ].filter(({ href }) => href);
  });
</script>

<ul class="trakt-person-links" role="list">
  {#each links as { key, label, href, icon: Glyph } (key)}
    <li>
      <a
        class="person-link"
        {href}
        target="_blank"
        rel="external noopener noreferrer"
        aria-label={label}
        {@attach hint(() => ({ content: label }))}
      >
        {#if Glyph}
          <Glyph class="person-link-glyph" aria-hidden="true" />
        {:else}
          {label}
        {/if}
      </a>
    </li>
  {/each}
  <li>
    <button
      type="button"
      class="person-link"
      aria-label={m.button_label_share()}
      onclick={() => shareLink(UrlBuilder.people(person.slug))}
      {@attach hint(() => ({ content: m.button_label_share() }))}
    >
      <IconShare2 class="person-link-glyph" aria-hidden="true" />
    </button>
  </li>
</ul>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-person-links {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--ni-6);
    margin: var(--ni-14) var(--ni-0) var(--ni-0);
    padding: var(--ni-0);
    list-style: none;

    .person-link {
      @include button-reset;
      @include control-fade;
      @include heavy-heading-font;

      display: grid;
      place-items: center;
      box-sizing: border-box;
      width: 100%;
      height: var(--control-height);
      border-radius: var(--border-radius-l);
      background: var(--color-surface-card);
      color: var(--color-external-chip-text);
      font-size: var(--font-size-label);
      line-height: var(--line-height-tag);
      text-decoration: none;

      @include for-mouse {
        &:hover {
          background: var(--color-surface-hover);
          color: var(--color-external-chip-text-hover);
        }
      }
    }

    :global(.person-link-glyph) {
      @include control-glyph(var(--icon-size-control));
    }
  }
</style>
