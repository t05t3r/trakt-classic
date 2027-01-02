export function avatarImage(container: HTMLElement): Element | null {
  return container.querySelector(
    `.trakt-lazy-image[data-kind='avatar'] img.image`,
  );
}
