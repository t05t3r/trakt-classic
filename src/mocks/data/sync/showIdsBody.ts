export const showIdsBody = (id: number) => ({
  shows: [{ ids: { trakt: id } }],
});
