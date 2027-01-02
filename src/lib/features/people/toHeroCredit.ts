import type { PersonCredit } from '#lib/requests/models/PersonCredits.ts';
import type { CreditBook, CreditDepartment } from './toCreditBook.ts';

type HeroCreditParams = {
  book: CreditBook;
  // The value of the picked Department.
  picked: string;
  // The key of the title the reader came from.
  title: string | undefined;
};

export type HeroCredit = Readonly<{
  department: CreditDepartment;
  credit: PersonCredit;
}>;

export function toHeroCredit(
  { book, picked, title }: HeroCreditParams,
): HeroCredit | undefined {
  const onTitle = book.departments.flatMap((department) => {
    const credit = department.credits.find(({ key }) => key === title);
    return credit ? [{ department, credit }] : [];
  });

  return onTitle.find(({ department }) => department.value === picked) ??
    onTitle.at(0);
}
