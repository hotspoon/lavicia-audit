export type Photo = { src: string; alt: string; position?: string };
export type WeddingEvent = { title: string; start: string; end?: string; venue: string; address: string; mapUrl: string | null };
export type Invitation = {
  preview: boolean;
  names: [string, string];
  fullNames: [string, string];
  parents: [string, string];
  initials: [string, string];
  timeZone: string;
  defaultGuest: string;
  intro: string;
  closing: string;
  events: WeddingEvent[];
  schedule: { time: string; label: string }[];
  dresscode: string | null;
  chapters: { title: string; text: string; photo: Photo | null }[];
  coverPhoto: Photo | null;
  couplePhotos: [Photo | null, Photo | null];
  photos: Photo[];
  audioUrl: string | null;
  video: { src: string; poster?: string; captions?: string } | null;
  gift: { bank: string; account: string; holder: string } | null;
  share: { url: string | null; image: string | null; description: string };
};

export const invitation: Invitation = {
  preview: true,
  names: ['Mempelai I', 'Mempelai II'],
  fullNames: ['Nama lengkap mempelai pertama', 'Nama lengkap mempelai kedua'],
  parents: ['Nama orang tua mempelai pertama', 'Nama orang tua mempelai kedua'],
  initials: ['M', 'M'],
  timeZone: 'Asia/Jakarta',
  defaultGuest: 'Tamu Undangan',
  intro: 'Dengan penuh syukur, kami mengundang Anda untuk menjadi bagian dari hari bahagia kami.',
  closing: 'Kehadiran dan doa restu Anda akan menjadi hadiah yang sangat berarti bagi kami.',
  events: [
    { title: 'Akad Nikah', start: '2027-06-20T09:00:00+07:00', end: '2027-06-20T10:30:00+07:00', venue: 'Nama lokasi akad', address: 'Alamat acara akan diisi', mapUrl: null },
    { title: 'Resepsi', start: '2027-06-20T18:00:00+07:00', end: '2027-06-20T21:00:00+07:00', venue: 'Nama lokasi resepsi', address: 'Alamat acara akan diisi', mapUrl: null },
  ],
  schedule: [],
  dresscode: null,
  chapters: [
    { title: 'Awal Pertemuan', text: 'Ceritakan bagaimana kalian pertama bertemu.', photo: null },
    { title: 'Perjalanan Bersama', text: 'Ceritakan momen penting dalam perjalanan kalian.', photo: null },
    { title: 'Menuju Pernikahan', text: 'Ceritakan bagaimana kalian memutuskan untuk menikah.', photo: null },
  ],
  coverPhoto: null,
  couplePhotos: [null, null],
  photos: [],
  audioUrl: null,
  video: null,
  gift: null,
  share: { url: null, image: null, description: 'Undangan pernikahan. Dengan sukacita, kami mengundang Anda untuk hadir dan memberikan doa restu.' },
};

export const coupleName = `${invitation.names[0]} & ${invitation.names[1]}`;
