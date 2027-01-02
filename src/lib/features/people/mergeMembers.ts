import { dedupe } from '#lib/utils/array/dedupe.ts';

// The API can list a member more than once, each time with other texts, such as jobs.
export function mergeMembers<
  F extends string,
  T extends { key: string } & Readonly<Record<F, ReadonlyArray<string>>>,
>(field: F, members: ReadonlyArray<T>): T[] {
  const byKey = Map.groupBy(members, ({ key }) => key);

  return dedupe(({ key }) => key, members).map((member) => ({
    ...member,
    [field]: dedupe(
      (text) => text,
      ...(byKey.get(member.key) ?? []).map((same) => same[field]),
    ),
  }));
}
