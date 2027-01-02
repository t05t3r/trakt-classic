import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';

export function toRoleText({
  characters,
  jobs,
}: Pick<PersonCredit, 'characters' | 'jobs'>): string {
  return [...characters, ...jobs].join(', ');
}
