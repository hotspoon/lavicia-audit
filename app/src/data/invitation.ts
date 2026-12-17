export const invitation = {
  names: ['Evelina', 'Kevin'],
  fullNames: ['Evelina Saraswati', 'Kevin Wijaya Kusuma'],
  coverDate: '12 | 12 | 26',
  eventDate: '2027-06-20T09:00:00+07:00',
  venue: 'Royal Glasshouse',
  address: 'Jl. Kebon Sirih No.17, Gambir, Menteng, Jakarta Pusat',
  chapters: [
    {title:'The First Chapter',image:'Evelina-Kevin-1.jpg',text:'It all began on a crisp evening in late 2020, when a chance encounter at an event brought two strangers together. What started as warm smiles and casual chatter quickly blossomed into late-night calls, deep conversations, and an effortless bond that marked the start of a beautiful journey together.'},
    {title:'The Growing Flame',image:'Evelina-Kevin-2.jpg',text:'As time moved forward, every quiet moment and shared dream anchored their hearts even deeper. Through life’s changing seasons, they became each other’s safe harbor and constant support, turning everyday memories into an unbreakable foundation of trust and affection.'},
    {title:'Forever Begins',image:'Evelina-Kevin-2.jpg',text:'On February 15, 2026, their love story reached a meaningful milestone as both families gathered to bless their future. Standing on the threshold of a new beginning, hand in hand, they are ready to step into marriage and write the rest of their lives together.'}
  ],
  photos:['Evelina-Kevin-3.jpg','Potret-Pernikahan-di-Arsitektur-Klasik.jpg','Evelina.jpg','Evelina-Kevin-1.jpg','Evelina-Kevin-e1791217407555.jpg','Evelina-Kevin-2.jpg','Evelina-Kevin5-1.jpg','Evelina-Kevin-7.jpg'],
  schedule:[['9:00 AM','Guests arrive'],['9:30 AM','Akad nikah, the marriage vows'],['10:00 AM','Signing of the marriage certificate'],['10:30 AM','Blessings from both parents'],['11:00 AM','Family portraits'],['11:30 AM','Reception opens, lunch is served'],['12:00 PM','Greetings and photographs'],['1:00 PM','Celebration ends']],
  audioUrl: null as string | null,
  videoUrl: null as string | null,
  gift: null as {bank:string;account:string;holder:string} | null,
};
export const asset = (file:string) => `/assets/images/${encodeURIComponent(file)}`;
