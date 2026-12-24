export type ToastProps = {
  message: string;
  // Picks the start border's colour.
  tone: 'error' | 'success';
  onDismiss: () => void;
};
