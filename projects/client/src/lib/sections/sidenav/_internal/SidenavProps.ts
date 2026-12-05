import type { SidenavCollapseProps } from './SidenavCollapseProps.ts';
import type { SidenavFrameProps } from './SidenavFrameProps.ts';

export type SidenavProps = Omit<SidenavFrameProps, 'children' | 'bar'> & {
  collapse: SidenavCollapseProps;
};
