import type { ChoiceMenuProps } from './ChoiceMenuProps.ts';
import type { SortDirectionButtonProps } from './SortDirectionButtonProps.ts';

export type SortControlsProps<K extends string> = {
  value: K;
  choices: ChoiceMenuProps<K>['choices'];
  onSelect: (by: K) => void;
  // Picking the current sort again reports here, not through `onSelect`.
  onRepick?: () => void;
  facts: Readonly<
    & Pick<SortDirectionButtonProps, 'direction' | 'isReversed' | 'isOneWay'>
    & {
      // Off it, by the sort or by its direction, the trigger lights.
      isDefault: boolean;
    }
  >;
  onReverse: () => void;
  align?: ChoiceMenuProps<K>['align'];
};
