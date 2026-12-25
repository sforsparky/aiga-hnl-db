/**
 * Every board list anyone has found, as it stood on the date in `source`. Roles and names are as printed there.
 * `president` files it under that person in presidents.ts, and `years` are the year pages that show it.
 * Leave a year out rather than guess it from its neighbors. Names and roles only: the originals had phone numbers and emails.
 */
export const BOARDS: { president: string; label: string; years: number[]; source: string; people: [role: string, name: string][] }[] = [
  {
    president: 'Bonnie Taam Sakai', label: '2004', years: [2004], source: 'Spark newsletter, spring and fall 2004',
    people: [['Vice President', 'Erik Kiyoi'], ['Secretary', 'Karyn Yasui Lau'], ['Treasurer', 'Matthew Heim'], ['Special Events Chair', 'Gayle Taketa'], ['Membership Chair', 'Lokelani Lum-King Cochrane'], ['Sponsorship Chair', 'Stacey Leong Mills'], ['Education Chair', 'Cyndee Hata'], ['Web Master', 'Dave Yanazaki']],
  },
  {
    president: 'Bonnie Taam Sakai', label: 'Spring 2006', years: [2006], source: 'Spark newsletter, spring 2006',
    people: [['Executive Vice President (President Elect)', 'Bernard Uy'], ['Secretary', 'Alicia Chang'], ['Treasurer', 'Matthew Heim'], ['Membership Chair', 'Alan M. Low'], ['Education Co-Chair', 'Ryan Hirata'], ['Education Co-Chair', 'Michael Horton'], ['Programs and Events Chair', 'Tanna Hee'], ['Web Co-Chair', 'Travis Lum'], ['Web Co-Chair', 'Steven Tu']],
  },
  {
    president: 'Bonnie Taam Sakai', label: 'Fall 2006', years: [2006], source: 'Spark newsletter, fall 2006',
    people: [['Executive Vice President (President Elect)', 'Bernard Uy'], ['Secretary', 'Alicia Chang'], ['Treasurer', 'Matthew Heim'], ['Membership Chair', 'Alan M. Low'], ['Education Co-Chair', 'Marlon Alojepan'], ['Education Co-Chair', 'Michael Horton'], ['Programs & Events Chair', 'Tanna Hee'], ['Sponsorship Chair', 'Ryan Hirata'], ['Web Chair', 'Travis Lum']],
  },
  {
    president: 'Bernard Uy', label: '2007', years: [2007], source: '2007 Winners Book',
    people: [['Immediate Past President', 'Bonnie Taam Sakai'], ['Treasurer', 'Matt Heim'], ['Secretary', 'Alicia Chang'], ['Membership Chair', 'Alan Low'], ['Sponsorship Chair', 'Ryan Hirata'], ['Education Chair', 'Marlon Alojepan'], ['Programs & Events Chair', 'Tanna Hee'], ['Multitasker', 'Clifford Cheng']],
  },
  {
    president: 'Chris Magpoc', label: '2009', years: [2009], source: 'Chapter website, September and December 2009',
    people: [['Vice President', 'Elden Ito'], ['Immediate Past President', 'Bernard Uy'], ['Past President', 'Bonnie Taam Sakai'], ['Treasurer', 'Matthew Heim'], ['Secretary', 'Alicia Chang'], ['Membership Chair', 'Alan M. Low'], ['Sponsorship Chair', 'Ryan Hirata'], ['Web Chair', 'Aaron Lee'], ['Education Co-Chair', 'Marlon Alojepan'], ['Education Chair', 'Michelle Saoit'], ['Sustainability Chair', 'Angelica Rabang'], ['Director-at-Large', 'Clifford Cheng'], ['Director-at-Large', 'Sithiporn Keller'], ['Director-at-Large', 'Ken Lincoln'], ['Director-at-Large', 'Saedene Yee-Ota']],
  },
  {
    president: 'Angelica Rabang', label: '2011–2012', years: [2011, 2012], source: 'Chapter website, September 2011 and February 2012',
    people: [['Immediate Past President', 'Chris Magpoc'], ['Vice President', 'Leslie Tamonte'], ['Treasurer', 'Matthew Heim'], ['Secretary', 'Malia Wisch'], ['Membership Chair', 'Alan M. Low'], ['Education Chair', 'Chae Lee'], ['Sponsorship Chair', 'Ken Lincoln'], ['Web Chair', 'Aaron Lee'], ['Communications Director', 'Joseph Schuck'], ['Programming Co-Chair', 'Michelle Carino'], ['Programming Co-Chair', 'Christine Koroki']],
  },
  {
    president: 'Angelica Rabang', label: 'Spring 2013', years: [2013], source: 'Chapter website, April 2013',
    people: [['Immediate Past President', 'Chris Magpoc'], ['Membership Chair', 'Leslie Tamonte'], ['Treasurer', 'Matthew Heim'], ['Secretary', 'Malia Wisch'], ['Web Chair', 'Aaron Lee'], ['Communications Co-Chair', 'Joseph Schuck'], ['Communications Co-Chair', 'Chris Ota'], ['Programming Chair', 'Michelle Carino']],
  },
  {
    president: 'Angelica Rabang', label: '2013–2014', years: [2013, 2014], source: 'Chapter website, October 2013 and March 2014',
    people: [['Immediate Past President', 'Chris Magpoc'], ['Membership Chair', 'Leslie Tamonte'], ['Treasurer', 'Michelle Carino'], ['Secretary', 'Malia Wisch'], ['Web Chair', 'Aaron Lee'], ['Communications Co-Chair', 'Joseph Schuck'], ['Communications Co-Chair', 'Chris Ota'], ['Programming Chair', 'Tiffany Higa'], ['Education Chair', 'Kathryne Sakata']],
  },
  {
    president: 'Angelica Rabang', label: '2014–2015', years: [2014, 2015], source: 'Chapter website, October 2014 and February 2015',
    people: [['Immediate Past President', 'Chris Magpoc'], ['Membership Chair', 'Leslie Tamonte'], ['Secretary', 'Malia Wisch'], ['Communications & Web Chair', 'Chris Ota'], ['Education Chair', 'Miha Banu'], ['At-Large', 'Ryan Yamamoto']],
  },
  {
    president: 'Malia Wisch', label: '2015–2016', years: [2015, 2016], source: 'Chapter website, September 2015 to June 2016',
    people: [['Immediate Past President', 'Angelica Rabang'], ['Education', 'Miha Banu'], ['Mentorship', 'Leslie Tamonte Cariaga'], ['Outreach', 'Matt Honda'], ['Programming', 'Stevie-Lyn Kim'], ['Web', 'Emmanuel Pilande'], ['Partnerships', 'Spencer Toyama'], ['Special Ops', 'Ryan Yamamoto'], ['Treasurer', 'Jen Zheng']],
  },
  {
    president: 'Malia Wisch', label: '2017', years: [2017], source: 'Chapter letterhead, October 2017',
    people: [['Vice President', 'Matt Honda'], ['Secretary', 'Mihaela Banu'], ['Treasurer', 'Stevie-Lyn Kim'], ['Communications', 'Lilian Cheng'], ['Web & Interactive', 'Mark Guillermo'], ['At Large', 'Alex Kawamoto'], ['Education', 'Scott Kawamura'], ['Logistics', 'Dori Leong'], ['Sponsorship', 'Di Salas']],
  },
  {
    president: 'Malia Wisch', label: '2018', years: [2018], source: 'Board photo from 2018, names from Mark Guillermo',
    people: [['Board Member', 'Stevie-Lyn Kim'], ['Board Member', 'Lilian Cheng'], ['Board Member', 'Mark Guillermo'], ['Board Member', 'Alex Kawamoto'], ['Board Member', 'Scott Kawamura'], ['Board Member', 'Dori Leong'], ['Board Member', 'Di Salas'], ['Board Member', 'Brent Shiratori']],
  },
  {
    president: 'Stevie-Lyn Kim', label: 'Summer 2019', years: [2019], source: 'Chapter website, July 2019',
    people: [['Vice President', 'Chase Conching'], ['Corporate Partnership Director', 'Brent Shiratori'], ['Treasurer / Programming Director', 'Dori Leong'], ['Engagement Director', 'Alex Kawamoto'], ['Communications Chair', 'Lilian Cheng'], ['Digital Director', 'Mark Dean Guillermo']],
  },
  {
    president: 'Stevie-Lyn Kim', label: 'Fall 2019', years: [2019], source: 'Chapter website, November 2019',
    people: [['Vice President', 'Chase Conching'], ['Treasurer / Programming Director', 'Dori Leong'], ['Secretary', 'Brent Shiratori'], ['Board Member', 'Kira DiIonno'], ['Board Member', 'Lauryn Gordines'], ['Board Member', 'Noah Gordines'], ['Board Member', 'Jamie Halliday-Frady'], ['Board Member', 'Courtney Ro'], ['Board Member', 'Allyson Villanueva'], ['(Past) Digital Director', 'Mark Dean Guillermo']],
  },
  {
    president: 'Chase Conching', label: '2021', years: [2021], source: 'Chapter website, November 2021',
    people: [['Vice President', 'Mario Quezada'], ['Secretary/Operations', 'Sarah Nanbu'], ['Treasurer/Programming', 'Alissa Masutani'], ['Education/Mentorship/Sponsorships', 'Charlie Alfaro'], ['Communications/Engagement', 'Romina Alanis Escano']],
  },
  {
    president: 'Chase Conching', label: '2022', years: [2022], source: 'Chapter website, May 2022, and still there unchanged in January 2025',
    people: [['Vice President', 'Mario Quezada'], ['Secretary/Operations', 'Sarah Nanbu'], ['Education/Mentorship/Sponsorships', 'Charlie Alfaro'], ['Communications/Engagement', 'Romina Alanis Escano']],
  },
];
