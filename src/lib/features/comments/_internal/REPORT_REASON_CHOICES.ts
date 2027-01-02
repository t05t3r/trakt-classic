import * as m from '$lib/features/i18n/messages.ts';
import type { CommentReportRequest } from '@trakt/api';

type ReportReasonChoice = {
  value: CommentReportRequest['reason'];
  label: string;
};

// In the API's order, without its `support` and `too_short`.
export const REPORT_REASON_CHOICES = [
  { value: 'spoilers', label: m.text_spoiler() },
  { value: 'language', label: m.text_report_reason_language() },
  { value: 'abusive', label: m.text_report_reason_abusive() },
  { value: 'spam', label: m.text_report_reason_spam() },
  { value: 'bigotry', label: m.text_report_reason_bigotry() },
  { value: 'political', label: m.text_report_reason_political() },
  { value: 'offtopic', label: m.text_report_reason_offtopic() },
  { value: 'duplicate', label: m.text_report_reason_duplicate() },
  { value: 'other', label: m.text_report_reason_other() },
] as const satisfies ReadonlyArray<ReportReasonChoice>;
