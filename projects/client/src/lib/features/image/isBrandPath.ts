const BRAND_PATH_PATTERN = /^brand\/[A-Za-z0-9_-]{1,64}\.svg$/;

export function isBrandPath(path: string): boolean {
  return BRAND_PATH_PATTERN.test(path);
}
