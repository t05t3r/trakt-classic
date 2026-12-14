// The body of a drop of one show at the date it is given.
export const dropBody = (id: number, hiddenAt: string) => ({
  shows: [{ ids: { trakt: id }, hidden_at: hiddenAt }],
});
