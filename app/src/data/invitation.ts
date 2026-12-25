export const invitation = {
  // Bride first in every public display.
  names: ['Azlia', 'Al Farisi'],
  fullNames: ['Azlia Saraswati Pramono, S.Pd., M.Pd.', 'Hamzah Al Farisi, S.Tr.Kom.'],
  parents: ['Mr. Adi Pramono and Mrs. Darminah', 'Mr. Nur Choliq and Mrs. Muyaik Ayati'],
  monogram: 'A&A',
  hashtag: '#ALifestartwithAZLIA',
  coverDate: '17 | 01 | 27',
  eventDate: '2027-01-17T07:00:00+07:00',
  eventEnd: '2027-01-17T14:00:00+07:00',
  eventDateLabel: 'Sunday, 17 January 2027',
  venue: 'Puri Teluk Jambe Grand Mosque',
  address: 'Sirnabaya, Telukjambe Timur, Karawang, West Java 41361',
  media: { desktop: 'jpg/AZLI3685.JPG', cover: 'jpg-v2/AZLI3631.JPG', portrait: 'jpg-v2/AZLI3635.JPG', bride: 'jpg-v2/AZLI3672-profile.JPG', groom: 'jpg-v2/AZLI3678-profile.JPG', filmStill: 'jpg/AZLI3712.JPG', closing: 'jpg-v2/AZLI3635.JPG' },
  chapters: [
    {title:'Where It All Began',image:'jpg/AZLI3687.JPG',text:'We first met at work as colleagues. Over time, our friendship grew as we got to know each other, and we decided to build a deeper connection.'},
    {title:'Growing Together',image:'jpg/AZLI3689.JPG',text:'From simple dates to everyday adventures, we made memories together and supported each other through every season of life.'},
    {title:'The Next Chapter',image:'jpg/AZLI3691.JPG',text:'Over years of sharing our lives, we decided to take the next step and begin a new chapter together as husband and wife.'}
  ],
  photos:['jpg-v2/AZLI3607.JPG','jpg-v2/azli3673.jpg','jpg-v2/AZLI3614.JPG','jpg-v2/AZLI3625.JPG','jpg-v2/AZLI3633.JPG','jpg-v2/AZLI3635.JPG','jpg-v2/AZLI3644.JPG','jpg-v2/AZLI3656.JPG','jpg-v2/AZLI3659.JPG','jpg-v2/AZLI3664.JPG','jpg-v2/AZLI3683.JPG','jpg-v2/AZLI3690.JPG','jpg-v2/AZLI3695.JPG','jpg-v2/AZLI3696.JPG','jpg-v2/AZLI3700.JPG','jpg-v2/AZLI3706.JPG','jpg-v2/AZLI3716.JPG','jpg-v2/AZLI3717.JPG'],
  schedule:[['07.00','Opening Ceremony'],['08.00','The Akad'],['11.00','Reception'],['14.00','Closing']],
  audioUrl: import.meta.env?.VITE_WEDDING_AUDIO_URL || '/assets/audio/video-games.mp3',
  audioTitle: 'Video Games — Lana Del Rey',
  videoUrl: null as string | null,
  giftAddress: { name: 'Arista Kost', address: 'Jl. H. Ahyar No.1, RT.6/RW.5, Duren Sawit, Kec. Duren Sawit, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13440', mapUrl: 'https://maps.app.goo.gl/N47VCkQniG1YvL6ZA' },
  gift: {bank:'BCA',account:'7425416910',holder:'Azlia Saraswati Pramono'} as {bank:string;account:string;holder:string} | null,
};
