import type { ToastProps } from '#lib/components/feedback/ToastProps.ts';
import { time } from '#lib/utils/timing/time.ts';
import { BehaviorSubject, type Observable } from 'rxjs';

type ToastTone = ToastProps['tone'];

export type ToastEntry = {
  readonly id: string;
  readonly message: string;
  readonly tone: ToastTone;
};

const ACTION_TOAST_DURATION = time.seconds(6);
const MAX_TOASTS = 3;

const toasts = new BehaviorSubject<ReadonlyArray<ToastEntry>>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();

const clearTimer = (id: string) => {
  clearTimeout(timers.get(id));
  timers.delete(id);
};

const dismiss = (id: string) => {
  if (!timers.has(id)) return;

  clearTimer(id);
  toasts.next(toasts.value.filter((toast) => toast.id !== id));
};

const startTimer = (id: string) => {
  clearTimer(id);
  timers.set(
    id,
    setTimeout(() => dismiss(id), ACTION_TOAST_DURATION),
  );
};

const notify = (message: string, tone: ToastTone = 'error') => {
  // A repeat keeps the toast already showing, which then fades after the last.
  const shown = toasts.value.find((toast) => toast.message === message);
  if (shown) return startTimer(shown.id);

  const id = crypto.randomUUID();
  const next = [{ id, message, tone }, ...toasts.value];

  next.slice(MAX_TOASTS).forEach((evicted) => clearTimer(evicted.id));
  startTimer(id);
  toasts.next(next.slice(0, MAX_TOASTS));
};

export function useToasts(): {
  toasts: Observable<ReadonlyArray<ToastEntry>>;
  notify: (message: string, tone?: ToastTone) => void;
  dismiss: (id: string) => void;
} {
  return {
    toasts: toasts.asObservable(),
    notify,
    dismiss,
  };
}
