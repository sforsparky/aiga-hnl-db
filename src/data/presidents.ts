/**
 * Chapter presidents, in order. `from` and `to` are the years a term began and ended, so a handover year has two names.
 * `likely` marks someone the chapter named as a past president without giving dates: theirs come from the gaps around them.
 * No years means nobody has found them yet.
 */
export const PRESIDENTS: { name: string; from?: number; to?: number; likely?: true; note?: string }[] = [
  { name: 'Oren Schlieman', from: 1990, to: 1992, note: 'Founded the chapter' },
  { name: 'Daphne Chu', from: 1992, to: 1994, likely: true },
  { name: 'Alfredo Garma', from: 1992, to: 1994, likely: true },
  { name: 'Eric Woo', from: 1994, to: 1996 },
  { name: 'Lynn (Kinoshita) Toma', from: 1996, to: 1998, likely: true },
  { name: 'Michael Horton', from: 1998, to: 1999 },
  { name: 'Jon Sueda', from: 1999, to: 2001, likely: true },
  { name: 'Stacey Leong Mills', from: 2001, to: 2003 },
  { name: 'Bonnie Taam Sakai', from: 2003, to: 2006, note: 'Vice president before that' },
  { name: 'Bernard Uy', from: 2006, to: 2009 },
  { name: 'Chris Magpoc', from: 2009, to: 2011 },
  { name: 'Angelica Rabang', from: 2011, to: 2015 },
  { name: 'Malia Wisch', from: 2015, to: 2018 },
  { name: 'Stevie-Lyn Kim', from: 2018, to: 2019 },
  { name: 'Chase Conching', note: 'President by November 2021, after Stevie-Lyn Kim' },
];

/** Who led the chapter in a year, in order. Empty when nobody knows. */
export const ledIn = (year: number) => PRESIDENTS.filter((p) => p.from && p.to && p.from <= year && year <= p.to);
