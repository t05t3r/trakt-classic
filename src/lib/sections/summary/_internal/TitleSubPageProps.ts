import type { ResolvedPathname } from '$app/types';
import type { QuickActionsTarget } from '#lib/features/media-actions/components/QuickActionsProps.ts';
import type { Title } from '#lib/features/summary/stores/useTitle.ts';
import type { InfoSection } from '#lib/sections/summary/InfoSection.ts';
import type { TitlePath } from '#lib/utils/url/UrlBuilder.ts';
import type { Snippet } from 'svelte';

export type TitleSubPageInfo = {
  // The sidebar's one entry.
  entry: Pick<InfoSection, 'id' | 'label' | 'count'> & {
    href: ResolvedPathname;
    isCurrent?: boolean;
  };
  // Takes the element whose Escape closes the toolbar's panel.
  toolbar?: Snippet<[escapeScope: HTMLElement | undefined]>;
  content: Snippet;
};

// What the frame hands the page it holds.
export type TitleSubPageFrame = {
  // Draws what is under the hero.
  info: Snippet<[TitleSubPageInfo]>;
  media: QuickActionsTarget;
  // The title's own page.
  href: TitlePath;
};

export type TitleSubPageProps = {
  title: Title;
  // The page shown, which leads the breadcrumb and the document title.
  current: string;
  // The name of the page's section, for a screen reader; `current` by default.
  hiddenHeading?: string;
  // Rendered anew for another title.
  children: Snippet<[TitleSubPageFrame]>;
};
