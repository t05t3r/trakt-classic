import { BehaviorSubject } from 'rxjs';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';

export function useCollapsedSection(key: string) {
  const isCollapsed = new BehaviorSubject(
    safeLocalStorage.getItem(key) === 'true',
  );

  return {
    isCollapsed: isCollapsed.asObservable(),
    toggle: () => {
      const newValue = !isCollapsed.value;
      safeLocalStorage.setItem(key, String(newValue));
      isCollapsed.next(newValue);
    },
  };
}
