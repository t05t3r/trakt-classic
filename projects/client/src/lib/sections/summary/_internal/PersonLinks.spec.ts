import type { Person } from '$lib/requests/models/Person.ts';
import { MattDamonMappedMock } from '$mocks/data/people/mapped/MattDamonMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClipboard } from '$test/beds/environment/stubClipboard.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import PersonLinks from './PersonLinks.svelte';

const NO_LINKS: Partial<Person> = {
  homepage: null,
  imdb: null,
  tmdbId: null,
  social: { wikipedia: null, instagram: null, wikidata: null },
};

function renderLinks(changes: Partial<Person> = {}) {
  return renderComponent(PersonLinks, {
    props: { person: { ...MattDamonMappedMock, ...changes } },
  });
}

describe('component: PersonLinks', () => {
  it('should link every page of the person, in order', () => {
    renderLinks({ homepage: 'https://mattdamon.example/' });

    expect(
      screen.getAllByRole('link').map((link) => [
        link.getAttribute('aria-label') ?? link.textContent?.trim(),
        link.getAttribute('href'),
      ]),
    ).toEqual([
      ['Official Site', 'https://mattdamon.example/'],
      ['IMDb', 'https://www.imdb.com/name/nm0000354'],
      ['TMDB', 'https://www.themoviedb.org/person/1892'],
      ['Wikipedia', 'https://en.wikipedia.org/wiki/Matt_Damon'],
      ['Instagram', 'https://www.instagram.com/matt_damon_official'],
      ['Wikidata', 'https://www.wikidata.org/wiki/Q175535'],
    ]);
  });

  it('should open each page in a new tab', () => {
    renderLinks();

    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'external noopener noreferrer');
    }
  });

  it('should leave no gap for a link the person lacks', () => {
    renderLinks({ imdb: null });

    expect(screen.queryByRole('link', { name: 'IMDb' })).not
      .toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Official Site' })).not
      .toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it('should offer Share alone for a person with no page elsewhere', () => {
    renderLinks(NO_LINKS);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Share' })).toBeInTheDocument();
  });

  it("should copy the address of the person's page", async () => {
    const written = stubClipboard();
    renderLinks();

    await userEvent.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() =>
      expect(written).toEqual([`${window.location.origin}/people/matt-damon`])
    );
  });

  it.each(['IMDb', 'Wikipedia'])(
    'should show the name of the %s link as its tooltip',
    async (name) => {
      stubClientRects();
      renderLinks();

      expect(await hoverTooltipLines(screen.getByRole('link', { name })))
        .toEqual([name]);
    },
  );

  it('should show the name of Share as its tooltip', async () => {
    stubClientRects();
    renderLinks();

    expect(
      await hoverTooltipLines(screen.getByRole('button', { name: 'Share' })),
    ).toEqual(['Share']);
  });
});
