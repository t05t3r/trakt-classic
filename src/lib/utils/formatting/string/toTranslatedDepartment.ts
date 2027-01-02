import * as m from '$lib/features/i18n/messages.ts';
import { normalizeTranslationKey } from './normalizeTranslationKey.ts';

const DEPARTMENT_MAP = {
  acting: m.translated_value_position_acting,
  production: m.translated_value_position_production,
  art: m.translated_value_position_art,
  crew: m.translated_value_position_crew,
  costume___make_up: m.translated_value_position_costume___make_up,
  directing: m.translated_value_position_directing,
  writing: m.translated_value_position_writing,
  sound: m.translated_value_position_sound,
  camera: m.translated_value_position_camera,
  lighting: m.translated_value_position_lighting,
  visual_effects: m.translated_value_position_visual_effects,
  editing: m.translated_value_position_editing,
  creator: m.translated_value_position_created_by,
  created_by: m.translated_value_position_created_by,
} as const;

// No fallback to the raw value: self, narrator and unknown show no label.
export function toTranslatedDepartment(department: string): string | undefined {
  const translationFn = DEPARTMENT_MAP[
    normalizeTranslationKey(department) as keyof typeof DEPARTMENT_MAP
  ];
  return translationFn?.();
}
