import type { SectionStatus } from './SectionStatus.ts';

// The empty and error states show a box in place of the content.
export function isBoxStatus(status: SectionStatus<unknown>): boolean {
  return status.kind === 'empty' || status.kind === 'error';
}
