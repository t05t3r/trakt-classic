import { BehaviorSubject } from 'rxjs';
import { safeLocalStorage } from '#lib/utils/storage/safeLocalStorage.ts';

// A choice of two that the browser keeps, off until it is made.
export function useStoredToggle(key: string) {
  const isOn = new BehaviorSubject(
    safeLocalStorage.getItem(key) === 'true',
  );

  return {
    isOn: isOn.asObservable(),
    toggle: () => {
      const newValue = !isOn.value;
      safeLocalStorage.setItem(key, String(newValue));
      isOn.next(newValue);
    },
  };
}
