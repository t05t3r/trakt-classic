export type LoadMoreSteps = {
  showLess: boolean;
  showMore: boolean;
  onless: () => void | Promise<void>;
  onmore: () => void | Promise<void>;
};
