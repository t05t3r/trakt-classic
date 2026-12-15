type CreateUnitFormatterProps = {
  locale: string;
  unit: 'day' | 'hour' | 'minute';
  unitDisplay: Intl.NumberFormatOptions['unitDisplay'];
};

export function createUnitFormatter({
  locale,
  unit,
  unitDisplay,
}: CreateUnitFormatterProps): Intl.NumberFormat {
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay });
}
