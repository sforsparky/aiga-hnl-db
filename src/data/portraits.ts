/**
 * Board members' portraits, from the chapter’s website, newsletters and Facebook page, or sent in. File names are the person's name.
 * No file means no portrait has been found, and the frame shows a silhouette.
 */
/** Set to false to take every portrait and silhouette off the site at once. */
export const PORTRAITS = true;

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/portraits/*.{jpg,png}', { eager: true });

/** One person, printed more than one way in the board lists. */
const SAME: Record<string, string> = {
  'Matt Heim': 'Matthew Heim',
  'Alan Low': 'Alan M. Low',
  'Mihaela Banu': 'Miha Banu',
  'Leslie Tamonte Cariaga': 'Leslie Tamonte',
  'Mark Dean Guillermo': 'Mark Guillermo',
};
const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-');
const found = new Map(Object.entries(files).map(([path, f]) => [path.split('/').pop()!.split('.')[0], f.default]));

/** The one spelling to match a person by. */
export const known = (name: string) => SAME[name] ?? name;
export const portraitOf = (name: string) => found.get(slug(known(name)));
