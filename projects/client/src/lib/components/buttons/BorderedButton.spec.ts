import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import { describeSharedButton } from '$test/beds/buttons/describeSharedButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import BorderedButton from './BorderedButton.svelte';

const NAME = 'component: BorderedButton';

describeSharedButton({
  name: NAME,
  renderButton: (props) => renderComponent(BorderedButton, { props }),
});

describe(NAME, () => {
  const button = () => screen.getByRole('button', { name: 'React' });

  it('should be named by its text alone, with no tooltip', () => {
    render(BorderedButton, { props: { label: 'React' } });

    expect(button()).toHaveTextContent(/^React$/);
    expect(button()).not.toHaveAttribute('aria-label');
    expect(readHint(button())).toBeUndefined();
  });

  it.each(
    [
      { glyphColor: undefined, drawn: 'count' },
      { glyphColor: 'count', drawn: 'count' },
      { glyphColor: 'help', drawn: 'help' },
      { glyphColor: 'tertiary', drawn: 'tertiary' },
    ] as const,
  )(
    'should draw its glyph before its text, hidden from assistive technology, in the $drawn colour given $glyphColor',
    ({ glyphColor, drawn }) => {
      render(BorderedButton, {
        props: { label: 'React', glyph: glyphSnippet, glyphColor },
      });

      const glyph = button().firstElementChild;

      expect(glyph?.querySelector('svg')).toHaveClass('glyph');
      expect(glyph).toHaveAttribute('aria-hidden', 'true');
      expect(glyph).toHaveAttribute('data-color', drawn);
      expect(button()).toHaveClass('has-glyph');
      expect(button()).toHaveTextContent(/^React$/);
    },
  );

  it('should draw its text alone without a glyph', () => {
    render(BorderedButton, { props: { label: 'React' } });

    expect(button().querySelector('[data-color]')).toBeNull();
    expect(button()).not.toHaveClass('has-glyph');
  });

  // The hiding is CSS keyed on this class.
  it.each([
    { isLabelHiddenOnPhone: true, isMarked: true },
    { isLabelHiddenOnPhone: undefined, isMarked: false },
  ])(
    'should keep its text for a screen reader, marked as hidden on a phone: $isMarked',
    ({ isLabelHiddenOnPhone, isMarked }) => {
      render(BorderedButton, {
        props: { label: 'React', glyph: glyphSnippet, isLabelHiddenOnPhone },
      });

      expect(button()).toHaveTextContent(/^React$/);
      expect(button().classList.contains('is-label-hidden-on-phone')).toBe(
        isMarked,
      );
    },
  );

  describe('with a figure', () => {
    it('should be named by its figure and its text, the figure first', () => {
      render(BorderedButton, { props: { label: 'replies', figure: '2' } });
      const replies = screen.getByRole('button', { name: '2 replies' });

      expect(replies).toHaveTextContent(/^2 replies$/);
      expect(replies).not.toHaveAttribute('aria-label');
      expect(replies).toHaveClass('has-figure');
    });

    it('should keep its figure in its name while blocked, before the reason', () => {
      render(BorderedButton, {
        props: { label: 'replies', figure: '2', blocked: 'Replies are off.' },
      });

      expect(screen.getByRole('button')).toHaveAccessibleName(
        '2 replies, Replies are off.',
      );
    });

    it('should mark its text alone as hidden on a phone', () => {
      render(BorderedButton, {
        props: {
          label: 'replies',
          figure: '2',
          glyph: glyphSnippet,
          isLabelHiddenOnPhone: true,
        },
      });

      expect(screen.getByRole('button', { name: '2 replies' }))
        .toHaveClass('is-label-hidden-on-phone');
      expect(screen.getByText('replies')).toHaveClass('bordered-button-label');
      expect(screen.getByText('2')).toHaveClass('bordered-button-figure');
    });
  });

  it('should take a name of its own over its text, which it still draws', () => {
    render(BorderedButton, {
      props: { label: 'Like', accessibleName: 'Your reaction: Like' },
    });

    expect(screen.getByRole('button', { name: 'Your reaction: Like' }))
      .toHaveTextContent(/^Like$/);
  });

  it('should keep its own name while blocked, before the reason', () => {
    render(BorderedButton, {
      props: {
        label: 'Like',
        accessibleName: 'Your reaction: Like',
        blocked: 'Reactions are off.',
      },
    });

    expect(screen.getByRole('button')).toHaveAccessibleName(
      'Your reaction: Like, Reactions are off.',
    );
  });

  // The colours are CSS keyed on this attribute.
  it.each(
    [
      { look: undefined, drawn: null },
      { look: 'own', drawn: 'own' },
      { look: 'spoiler', drawn: 'spoiler' },
    ] as const,
  )('should mark the look $look as $drawn', ({ look, drawn }) => {
    render(BorderedButton, { props: { label: 'React', look } });

    expect(button().getAttribute('data-look')).toBe(drawn);
  });

  it.each([true, false])(
    'should end with a caret that turns up only on its own aria-expanded, here %s',
    (expanded) => {
      render(BorderedButton, {
        props: { label: 'React', hasCaret: true, 'aria-expanded': expanded },
      });

      const caret = button().lastElementChild;

      expect(caret).toHaveClass(
        'tabler-icon-caret-down-filled',
        'trakt-icon-expander',
      );
      expect(caret).toHaveAttribute('aria-hidden', 'true');
      // The expander turns up under the selector this matches.
      expect(caret?.closest("[aria-expanded='true']")).toBe(
        expanded ? button() : null,
      );
    },
  );

  it('should draw no caret and no figure unless given them', () => {
    render(BorderedButton, { props: { label: 'React' } });

    expect(button().querySelector('svg')).toBeNull();
    expect(button()).not.toHaveClass('has-figure');
  });
});
