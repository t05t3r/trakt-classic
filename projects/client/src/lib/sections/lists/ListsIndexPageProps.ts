export type ListsIndexView =
  | 'personal'
  | 'collaborations'
  | 'liked-personal'
  | 'liked-official';

export type ListsIndexPageProps = {
  slug: string;
  view: ListsIndexView;
};
