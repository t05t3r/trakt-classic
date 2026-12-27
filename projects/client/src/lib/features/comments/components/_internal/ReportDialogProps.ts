import type { ReportCommentProps } from './ReportCommentProps.ts';

// Its owner unmounts it on a close, while a report on its way goes on.
export type ReportDialogProps =
  & ReportCommentProps
  & { onClose: () => void };
