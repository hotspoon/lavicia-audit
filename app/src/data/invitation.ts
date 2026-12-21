export type Chapter = {
  title: string;
  image: string;
  text: string;
};

export type GiftDetails = {
  bank: string;
  account: string;
  holder: string;
};

export const invitation = {
  names: ['Al Farisi', 'Azlia'],
  fullNames: ['Hamzah Al Farisi', 'Azlia Saraswati Pramono'],
  parents: ['Nurcholiq dan Muyaik Ayati', 'Adi Pramono dan Darminah'],
  coverDate: '17 | 01 | 27',
  eventDate: '2027-01-17T07:00:00+07:00',
  venue: 'Puri Teluk Jambe Grand Mosque',
  address: 'Sirnabaya, Telukjambe Timur, Karawang, West Java 41361',
  chapters: [
    {
      title: 'Awal Pertemuan',
      image: 'jpg/AZLI3449.JPG',
      text: 'Ketemu di tempat kerja sebagai rekan kerja, awalnya hanya sebatas teman kerja, namun seiring berjalannya waktu, kami mulai saling mengenal satu sama lain dan akhirnya memutuskan untuk menjalin hubungan yang lebih serius.',
    },
    {
      title: 'Perjalanan Bersama',
      image: 'jpg/AZLI3450.JPG',
      text: 'Main bersama, ngedate bareng, dan saling mendukung satu sama lain dalam berbagai hal.',
    },
    {
      title: 'Menuju Pernikahan',
      image: 'jpg/AZLI3451.JPG',
      text: 'Setelah beberapa tahun menjalin hubungan, kami memutuskan untuk melangkah ke jenjang yang lebih serius.',
    },
  ] satisfies Chapter[],
  photos: [
    'jpg/AZLI3449.JPG',
    'jpg/AZLI3450.JPG',
    'jpg/AZLI3451.JPG',
    'jpg/AZLI3452.JPG',
    'jpg/AZLI3453.JPG',
    'jpg/AZLI3454.JPG',
    'jpg/AZLI3455.JPG',
    'jpg/AZLI3456.JPG',
  ],
  schedule: [
    ['07.00', 'Akad Nikah'],
    ['09.00', 'Selesai Akad Nikah'],
    ['11.00', 'Resepsi'],
    ['14.00', 'Acara Selesai'],
  ],
  audioUrl: null as string | null,
  videoUrl: null as string | null,
  gift: {
    bank: 'BCA',
    account: '7425416910',
    holder: 'Azlia Saraswati Pramono',
  } as GiftDetails | null,
};

export const asset = (file: string) => `/assets/images/${encodeURIComponent(file)}`;
