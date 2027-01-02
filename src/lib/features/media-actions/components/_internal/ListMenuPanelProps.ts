import type { ListMenuProps } from './ListMenuProps.ts';

export type ListMenuPanelProps = Pick<ListMenuProps, 'type' | 'id'> & {
  onClose: () => void;
};
