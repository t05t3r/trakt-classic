import * as m from '#lib/features/i18n/messages.ts';
import { toDepartment } from '#lib/features/people/departments.ts';
import type { Person } from '#lib/requests/models/Person.ts';
import type { StatsRow, StatsValue } from '#lib/sections/summary/StatsRow.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';
import { differenceInYears } from 'date-fns/differenceInYears';
import { toDayValues } from './toDayValues.ts';

type PersonFactsInput = {
  person: Person;
  today: Date;
};

type Values = ReadonlyArray<StatsValue>;

const CM_PER_INCH = 2.54;
const INCHES_PER_FOOT = 12;

const GENDERS: ReadonlyMap<string, () => string> = new Map([
  ['male', m.text_person_gender_male],
  ['female', m.text_person_gender_female],
  ['non_binary', m.text_person_gender_non_binary],
]);

const toTextValues = (key: string, text: string | Nil): Values => (text ? [{ key, text }] : []);

function toAgeValues({ person, today }: PersonFactsInput): Values {
  const { birthday, deathDate } = person;
  if (!birthday || deathDate) return [];

  return [{ key: 'age', text: String(differenceInYears(today, birthday)) }];
}

function toDeathValues({ birthday, deathDate }: Person): Values {
  if (!deathDate) return [];

  const alt = birthday
    ? m.text_person_aged({ age: differenceInYears(deathDate, birthday) })
    : undefined;

  return toDayValues('died', deathDate).map((value) => ({ ...value, alt }));
}

function toHeightValues(centimeters: number | Nil): Values {
  if (!centimeters) return [];

  const inches = Math.round(centimeters / CM_PER_INCH);

  return [
    {
      key: 'height',
      text: m.text_person_height_feet({
        feet: Math.floor(inches / INCHES_PER_FOOT),
        inches: inches % INCHES_PER_FOOT,
      }),
      alt: m.text_person_height_cm({ centimeters: Math.round(centimeters) }),
    },
  ];
}

function toDepartmentLabel(department: string | Nil): string | undefined {
  if (!department || department === 'unknown') return undefined;

  return toDepartment(department).label;
}

// Only the facts the person has.
export function toPersonFacts({ person, today }: PersonFactsInput): ReadonlyArray<StatsRow> {
  const { birthday, height, gender, birthplace, department } = person;

  return [
    {
      key: 'age',
      label: m.header_person_age(),
      values: toAgeValues({ person, today }),
    },
    {
      key: 'birthday',
      label: m.header_person_birthday(),
      values: birthday ? toDayValues('birthday', birthday) : [],
    },
    {
      key: 'died',
      label: m.header_person_died(),
      values: toDeathValues(person),
    },
    {
      key: 'height',
      label: m.header_person_height(),
      values: toHeightValues(height),
    },
    {
      key: 'gender',
      label: m.header_person_gender(),
      values: toTextValues('gender', GENDERS.get(gender ?? '')?.()),
    },
    {
      key: 'birthplace',
      label: m.header_person_birthplace(),
      values: toTextValues('birthplace', birthplace),
    },
    {
      key: 'known-for',
      label: m.header_person_known_for(),
      values: toTextValues('known-for', toDepartmentLabel(department)),
    },
  ].filter(({ values }) => !isEmpty(values));
}
