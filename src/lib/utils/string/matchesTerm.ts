// Lowercased first, since a capital's lowercase can itself hold a combining mark.
const fold = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

export function matchesTerm(text: string, term: string): boolean {
  return fold(text).includes(fold(term.trim()));
}
