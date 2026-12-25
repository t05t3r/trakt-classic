import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';

export function openEyeMenu(): Promise<HTMLElement> {
  return openMenuByClick('Fade or hide', 'Fade or hide');
}
