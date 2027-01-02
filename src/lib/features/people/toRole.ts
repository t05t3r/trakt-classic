import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import { dedupe } from '#lib/utils/array/dedupe.ts';
import { toRoleText } from './toRoleText.ts';

const NO_ROLES: ReadonlyArray<string> = ['In Memory Of', 'Thanks'];
const VAGUE_ROLE = 'Other';

// A text that names a part or a job, or undefined for a credit with no role.
export function toRole(
  credits: ReadonlyArray<Pick<PersonCredit, 'characters' | 'jobs'>>,
): string | undefined {
  const toTexts = (field: 'characters' | 'jobs') =>
    dedupe((text) => text, ...credits.map((credit) => credit[field])).filter(
      (text) => !NO_ROLES.includes(text),
    );

  const characters = toTexts('characters');
  const jobs = toTexts('jobs');
  const isRole = [...characters, ...jobs].some((text) => text !== VAGUE_ROLE);

  return isRole ? toRoleText({ characters, jobs }) : undefined;
}
