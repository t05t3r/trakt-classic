// As in SvelteKit, a rune that holds the history entry's state, which each navigation gives anew.
export const pageState = new (class {
  current = $state.raw<App.PageState>({});
})();
