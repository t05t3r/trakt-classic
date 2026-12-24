export type ListsIndexView = 'personal' | 'liked-personal' | 'liked-official';

export type ListsIndexPageProps = {
  slug: string;
  view: ListsIndexView;
};
