import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';

export function isSelfCredit(
  { characters }: Pick<PersonCredit, 'characters'>,
): boolean {
  return characters.some((character) => /^Self\b/.test(character));
}
