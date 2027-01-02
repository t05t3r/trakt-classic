import type { TitlePerson } from '#lib/features/summary/PeopleGroup.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { SILO } from '#mocks/data/media-actions/SILO.ts';
import { NO_HEADSHOT } from '#mocks/data/people/NO_HEADSHOT.ts';
import { HUGH_GRANT } from '#mocks/data/search/HUGH_GRANT.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { cardLines } from '#test/beds/media-card/cardLines.ts';
import { cardArtOf } from '#test/beds/media/cardArtOf.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import PersonCard from './PersonCard.svelte';

const HUGH: TitlePerson = {
  key: 'hugh-grant',
  name: 'Hugh Grant',
  headshot: HUGH_GRANT.headshot,
  role: 'Mr. Reed',
};

function renderCard(fields: Partial<TitlePerson> = {}) {
  const { container } = renderComponent(PersonCard, {
    props: {
      person: { ...HUGH, ...fields },
      from: { ...SILO, department: 'acting' },
    },
  });

  return {
    container,
    card: assertDefined(
      container.querySelector<HTMLElement>('.trakt-poster-card'),
      'PersonCard rendered no card',
    ),
  };
}

const nameLink = () => screen.getByRole('link', { name: 'Hugh Grant' });

describe('component: PersonCard', () => {
  it('should link the name to the person, from the title and the Department', () => {
    renderCard();

    expect(screen.getAllByRole('link')).toEqual([nameLink()]);
    expect(nameLink()).toHaveAttribute(
      'href',
      '/people/hugh-grant?show=180770&department=acting',
    );
  });

  it.each([
    {
      name: 'the role, then the episode count',
      fields: { episodeCount: 36 },
      lines: ['Mr. Reed', '36 episodes'],
    },
    {
      name: 'the count of a single episode',
      fields: { episodeCount: 1 },
      lines: ['Mr. Reed', '1 episode'],
    },
    { name: 'the role alone', fields: {}, lines: ['Mr. Reed'] },
    {
      name: 'the episode count alone, with no line for an empty role',
      fields: { role: '', episodeCount: 36 },
      lines: ['36 episodes'],
    },
    { name: 'no line', fields: { role: '' }, lines: [] },
  ])(
    'should show $name under the name and in the tooltip',
    async ({ fields, lines }) => {
      stubClientRects();
      const { card } = renderCard(fields);

      expect(cardLines(card)).toEqual(lines);
      expect(await hoverTooltipLines(nameLink()))
        .toEqual(['Hugh Grant', ...lines]);
    },
  );

  it('should cut a long line with an ellipsis', () => {
    renderCard({ episodeCount: 36 });

    ['Mr. Reed', '36 episodes'].forEach((line) =>
      expect(screen.getByText(line)).toHaveClass('ellipsis')
    );
  });

  it("should draw the headshot at Trakt's thumb", () => {
    const { container } = renderCard();

    expect(container.querySelector('.poster img.image'))
      .toHaveAttribute('src', HUGH_GRANT.headshot.url.thumb);
  });

  it('should draw the figure of a person without a headshot', () => {
    const { container } = renderCard({ headshot: NO_HEADSHOT });

    expect(cardArtOf(container)).toEqual(['person']);
    expect(container.querySelector('.has-figure')).toBeInTheDocument();
  });
});
