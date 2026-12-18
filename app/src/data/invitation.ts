export const invitation = {
  names: ['Al Farisi', 'Azlia'],
  fullNames: ['Hamzah Al Farisi', 'Azlia Saraswati Pramono'],
  parents: ['Nurcholiq dan Muyaik Ayati', 'Adi Pramono dan Darminah'],
  coverDate: '17 | 01 | 27',
  eventDate: '2027-01-17T07:00:00+07:00',
  venue: 'Puri Teluk Jambe Grand Mosque',
  address: 'Sirnabaya, Telukjambe Timur, Karawang, West Java 41361',
  chapters: [
    {title:'Awal Pertemuan',image:'Evelina-Kevin-1.jpg',text:'Ketemu di tempat kerja sebagai rekan kerja, awalnya hanya sebatas teman kerja, namun seiring berjalannya waktu, kami mulai saling mengenal satu sama lain dan akhirnya memutuskan untuk menjalin hubungan yang lebih serius.'},
    {title:'Perjalanan Bersama',image:'Evelina-Kevin-2.jpg',text:'Main bersama, ngedate bareng, dan saling mendukung satu sama lain dalam berbagai hal. Kami melewati banyak momen indah dan juga tantangan bersama, yang membuat hubungan kami semakin kuat.'},
    {title:'Menuju Pernikahan',image:'Evelina-Kevin-2.jpg',text:'Setelah beberapa tahun menjalin hubungan, kami memutuskan untuk melangkah ke jenjang yang lebih serius dan mengikat janji suci dalam pernikahan. Kami berharap dapat membangun keluarga yang bahagia dan harmonis bersama.'}
  ],
  photos:['Evelina-Kevin-3.jpg','Potret-Pernikahan-di-Arsitektur-Klasik.jpg','Evelina.jpg','Evelina-Kevin-1.jpg','Evelina-Kevin-e1791217407555.jpg','Evelina-Kevin-2.jpg','Evelina-Kevin5-1.jpg','Evelina-Kevin-7.jpg'],
  schedule:[['07.00','Akad Nikah'],['09.00','Selesai Akad Nikah'],['11.00','Resepsi'],['14.00','Acara Selesai']],
  audioUrl: null as string | null,
  videoUrl: null as string | null,
  gift: {bank:'BCA',account:'7425416910',holder:'Azlia Saraswati Pramono'} as {bank:string;account:string;holder:string} | null,
};
export const asset = (file:string) => `/assets/images/${encodeURIComponent(file)}`;
