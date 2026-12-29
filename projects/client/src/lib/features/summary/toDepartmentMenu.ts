import * as m from '$lib/features/i18n/messages.ts';
import type { PeopleGroup } from './PeopleGroup.ts';

type DepartmentMenuParams = {
  groups: ReadonlyArray<PeopleGroup>;
  shown: PeopleGroup;
};

type DepartmentMenu = {
  label: string;
  prefix: string;
  value: string;
  choices: ReadonlyArray<
    { value: string; label: string; group: string; count: number }
  >;
};

const PREFIXES: Readonly<Record<PeopleGroup['kind'], () => string>> = {
  cast: m.button_label_people_actors,
  crew: m.button_label_people_crew,
};

const HEADINGS: Readonly<Record<PeopleGroup['kind'], () => string>> = {
  cast: m.list_title_actors,
  crew: m.list_title_crew,
};

export function toDepartmentMenu(
  { groups, shown }: DepartmentMenuParams,
): DepartmentMenu {
  return {
    label: m.label_people_department(),
    prefix: PREFIXES[shown.kind](),
    value: shown.value,
    choices: groups.map(({ kind, value, label, members }) => ({
      value,
      label,
      group: HEADINGS[kind](),
      count: members.length,
    })),
  };
}
