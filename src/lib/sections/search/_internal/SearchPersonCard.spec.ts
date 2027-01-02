import type { PersonSummary } from '#lib/requests/models/PersonSummary.ts';
import { NO_HEADSHOT } from '#mocks/data/people/NO_HEADSHOT.ts';
import { HUGH_GRANT } from '#mocks/data/search/HUGH_GRANT.ts';
import { captionTag } from '#test/beds/badges/captionTag.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fixNow } from '#test/beds/date/fixNow.ts';
import { cardArtOf } from '#test/beds/media/cardArtOf.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import SearchPersonCard from './SearchPersonCard.svelte';

function renderCard(fields: Partial<PersonSummary> = {}) {
  const { container } = renderComponent(SearchPersonCard, {
    props: { person: { ...HUGH_GRANT, ...fields } },
  });

  return {
    container,
    titles: container.querySelector('.titles'),
  };
}

beforeEach(() => {
  fixNow(new Date(2026, 11, 22));
});

describe('section: SearchPersonCard', () => {
  it("should announce one link, the person's name, to their page", () => {
    renderCard();

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links.at(0)).toHaveAccessibleName('Hugh Grant');
    expect(links.at(0)).toHaveAttribute('href', '/people/hugh-grant');
  });

  it('should draw the headshot', () => {
    const { container } = renderCard();

    expect(container.querySelector('.poster img.image')).toHaveAttribute(
      'src',
      HUGH_GRANT.headshot.url.thumb,
    );
  });

  it('should draw the figure of a person without a headshot', () => {
    const { container } = renderCard({ headshot: NO_HEADSHOT });

    expect(cardArtOf(container)).toEqual(['person']);
    expect(container.querySelector('.has-figure')).toBeInTheDocument();
  });

  it('should tag the person with their age and their department', () => {
    const { titles } = renderCard();

    expect(titles).toHaveTextContent(/^Hugh Grant\s*Age 66\s*Acting$/);
    ['Age 66', 'Acting'].forEach((chip) =>
      expect(captionTag(chip)).toHaveAttribute('data-color', 'generic'),
    );
  });

  it('should show the name alone for a person with no chip', () => {
    const { titles } = renderCard({ birthday: null, knownFor: null });

    expect(titles?.children).toHaveLength(1);
    expect(titles).toHaveTextContent(/^Hugh Grant$/);
  });
});
