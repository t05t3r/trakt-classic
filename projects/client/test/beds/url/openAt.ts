export function openAt(path: string) {
  // Skips SvelteKit's dev wrapper, which warns; specs mock the router it guards.
  History.prototype.replaceState.call(window.history, null, '', path);
}
