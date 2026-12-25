export type ShowPathParams =
  & { slug: string }
  & (
    | { season?: undefined; episode?: undefined }
    | { season: number; episode?: number }
  );

export function toShowPath({ slug, season, episode }: ShowPathParams): string {
  const show = `/shows/${encodeURIComponent(slug)}`;
  if (season == null) return show;
  if (episode == null) return `${show}/seasons/${season}`;

  return `${show}/seasons/${season}/episodes/${episode}`;
}
