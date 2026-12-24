const MIN_TERM_LENGTH = 2;

export function isSearchTerm(term: string): boolean {
  return term.trim().length >= MIN_TERM_LENGTH;
}
