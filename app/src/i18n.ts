export type Locale = 'en' | 'id';

type TranslationMap = Record<string, string>;

const translations: Record<Locale, TranslationMap> = {
  en: {},
  id: {
    'Loading invitation': 'Memuat undangan',
    'The Wedding Of': 'Pernikahan',
    'Sunday, 17 January 2027': 'Minggu, 17 Januari 2027',
    'Puri Teluk Jambe Grand Mosque': 'Masjid Raya Puri Teluk Jambe',
    'Sirnabaya, Telukjambe Timur, Karawang, West Java 41361': 'Sirnabaya, Telukjambe Timur, Karawang, Jawa Barat 41361',
    'AM': 'WIB',
    'Wedding portrait': 'Foto pernikahan',
    'Wedding portrait ': 'Foto pernikahan ',
    'Find someone who knows that you are': 'Temukan seseorang yang tahu bahwa kamu',
    'not perfect but treats you as if you are.': 'tidak sempurna tetapi memperlakukanmu seolah-olah sempurna.',
    'Wedding invitation cover': 'Sampul undangan pernikahan',
    'Open invitation': 'Buka undangan',
    'Dear ': 'Kepada ',
    'Our Guest': 'Tamu Undangan',
    'Open the envelope, step into our day': 'Buka amplop dan hadir di hari bahagia kami',
    'The wedding of ': 'Pernikahan ',
    'Enlarge wedding photo': 'Perbesar foto pernikahan',
    'Close photo': 'Tutup foto',
    'Tap the photo': 'Ketuk foto',
    'for a closer look': 'untuk melihat lebih dekat',
    'Play music': 'Putar musik',
    'Pause music': 'Jeda musik',
    'Wedding photo preview': 'Pratinjau foto pernikahan',
    'Wedding portrait preview': 'Pratinjau potret pernikahan',
    'Close preview': 'Tutup pratinjau',
    'Previous slide': 'Slide sebelumnya',
    'Next slide': 'Slide berikutnya',
    'Bride & Groom': 'Mempelai',
    'By the grace of Allah and the blessings of our families, together with our parents we request the honour of your presence and your blessings on our wedding.': 'Dengan rahmat Allah dan restu keluarga, bersama orang tua kami memohon kehadiran dan doa restu Anda di pernikahan kami.',
    'Mr. Adi Pramono and Mrs. Darminah': 'Bapak Adi Pramono dan Ibu Darminah',
    'Mr. Nurcholiq and Mrs. Muyaik Ayati': 'Bapak Nurcholiq dan Ibu Muyaik Ayati',
    'Daughter of': 'Putri dari',
    'Son of': 'Putra dari',
    'First of two children': 'Anak pertama dari dua bersaudara',
    'Second of three children': 'Anak kedua dari tiga bersaudara',
    'The': 'Rangkaian',
    'Details': 'Acara',
    'Illustration of the wedding venue': 'Ilustrasi lokasi pernikahan',
    'Countdown': 'Hitung mundur',
    'Day': 'Hari',
    'Hour': 'Jam',
    'Minute': 'Menit',
    'Second': 'Detik',
    'Remind Me': 'Ingatkan Saya',
    'View Location': 'Lihat Lokasi',
    'Rundown': 'Susunan Acara',
    'Guest Arrival': 'Kedatangan tamu',
    'Opening Ceremony': 'Acara dimulai',
    'The Akad': 'Akad Nikah',
    'Javanese Traditional Ceremony': 'Prosesi Adat Jawa',
    'Reception': 'Resepsi',
    'Closing': 'Penutupan',
    'Event Ends': 'Acara selesai',
    'Dress Code': 'Dress Code',
    'Formal and modest attire is kindly requested.': 'Mohon mengenakan busana formal dan sopan.',
    'Love Story': 'Kisah Cinta',
    'Our love story': 'Kisah cinta kami',
    'Love story navigation': 'Navigasi kisah cinta',
    'Previous chapter': 'Bab sebelumnya',
    'Next chapter': 'Bab berikutnya',
    'Chapter': 'Bab',
    'Chapter ': 'Bab ',
    'Where It All Began': 'Awal Mula',
    'We first met at work as colleagues. Over time, our friendship grew as we got to know each other, and we decided to build a deeper connection.': 'Kami pertama kali bertemu di tempat kerja sebagai rekan. Seiring waktu, persahabatan kami tumbuh dan kami memutuskan untuk membangun hubungan yang lebih dalam.',
    'Growing Together': 'Tumbuh Bersama',
    'From simple dates to everyday adventures, we made memories together and supported each other through every season of life.': 'Dari kencan sederhana hingga petualangan sehari-hari, kami menciptakan kenangan dan saling mendukung dalam setiap musim kehidupan.',
    'The Next Chapter': 'Bab Terakhir',
    'Over years of sharing our lives, we decided to take the next step and begin a new chapter together as husband and wife.': 'Setelah bertahun-tahun berbagi kehidupan, kami memutuskan melangkah bersama dan memulai babak baru sebagai suami istri.',
    'Portraits of Us': 'Potret Kami',
    'A short history of two people slowly becoming one story.': 'Kisah singkat dua insan yang perlahan menjadi satu cerita.',
    'View photo ': 'Lihat foto ',
    'Wedding Gift': 'Hadiah Pernikahan',
    'Your presence and blessings are the greatest gifts to us. Should you wish to send a wedding gift, our bank details are available below.': 'Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami. Jika ingin mengirim hadiah, detail rekening tersedia di bawah ini.',
    'Tap the seal': 'Ketuk segel',
    'Close': 'Tutup',
    'Wedding Wish': 'Ucapan Pernikahan',
    'Kindly leave your sincere prayers and wishes to us and our families': 'Silakan tinggalkan doa dan ucapan tulus untuk kami dan keluarga.',
    'Full Name *': 'Nama Lengkap *',
    'Attendance Status ': 'Konfirmasi kehadiran',
    'Attending': 'Hadir',
    'Unable to attend': 'Tidak dapat hadir',
    'Number of guests (max. 2 guests) ': 'Jumlah tamu yang hadir (maks. 2 orang) ',
    '1 guest': '1 tamu',
    'Attending alone': 'Hadir sendiri',
    '2 guests': '2 tamu',
    'Attending with a plus one': 'Hadir bersama pendamping',
    'Wishes/Message': 'Ucapan/Pesan',
    'Wishes . . .': 'Ucapan . . .',
    'Share my name, attendance and wish on this invitation.': 'Bagikan nama, kehadiran, dan ucapan saya di undangan ini.',
    'Send Confirmation': 'Kirim Konfirmasi',
    'Messages from our guests': 'Pesan dari para tamu',
    'Loading wedding wishes…': 'Memuat ucapan pernikahan…',
    'More wishes': 'Ucapan lainnya',
    'With love,': 'Dengan cinta,',
    '— Qur’an, Ar-Rum 30:21': '— Al-Qur’an, Ar-Rum 30:21',
    '“And one of His signs is that He created for you spouses from among yourselves so that you may find comfort in them. And He has placed between you compassion and mercy. Surely in this are signs for people who reflect.”': '“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan dari jenismu sendiri, agar kamu merasa tenteram kepadanya. Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu terdapat tanda-tanda bagi kaum yang berpikir.”',
    'Copy account number': 'Salin nomor rekening',
    'Copied': 'Tersalin',
    'Unable to copy': 'Tidak dapat menyalin',
    'Bank ': 'Bank ',
    'Please enter your name, attendance and number of guests.': 'Mohon isi nama, status kehadiran, dan jumlah tamu.',
    'We could not confirm your submission. Please try again.': 'Konfirmasi tidak dapat diproses. Silakan coba lagi.',
    'RSVP is currently unavailable. Please try again later.': 'RSVP sedang tidak tersedia. Silakan coba lagi nanti.',
    'Sending confirmation…': 'Mengirim konfirmasi…',
    'Thank you! Your confirmation has been received.': 'Terima kasih! Konfirmasi Anda telah diterima.',
    'This confirmation has already been received.': 'Konfirmasi ini sudah diterima sebelumnya.',
    'Please wait a few minutes before sending another confirmation.': 'Tunggu beberapa menit sebelum mengirim konfirmasi lagi.',
    'We could not confirm your submission. Please try again later.': 'Konfirmasi tidak dapat diproses. Silakan coba lagi nanti.',
    'Wedding wishes are currently unavailable.': 'Ucapan pernikahan sedang tidak tersedia.',
    'Be the first to leave a wedding wish.': 'Jadilah yang pertama meninggalkan ucapan pernikahan.',
    'Attending · ': 'Hadir · ',
  },
};

const originalText = new WeakMap<Text, string>();
const originalAttributes = new WeakMap<HTMLElement, Map<string, string>>();

let locale: Locale = (() => {
  const requested = new URLSearchParams(location.search).get('lang')
    ?? new URLSearchParams(location.search).get('locale');
  const normalized = requested?.toLowerCase();
  if (normalized?.startsWith('id')) return 'id';
  if (normalized?.startsWith('en')) return 'en';
  const saved = localStorage.getItem('lavicia-locale');
  if (saved === 'en' || saved === 'id') return saved;
  return navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
})();

export const getLocale = () => locale;
export const t = (text: string) => {
  const direct = translations[locale][text];
  if (direct !== undefined) return direct;
  const prefix = Object.keys(translations[locale])
    .filter((key) => key.endsWith(' ') && text.startsWith(key))
    .sort((a, b) => b.length - a.length)[0];
  return prefix ? translations[locale][prefix] + text.slice(prefix.length) : text;
};
export const setLocale = (next: Locale) => {
  locale = next;
  localStorage.setItem('lavicia-locale', next);
};

export type LocalizedChapter = {
  title: string;
  titleId?: string;
  text: string;
  textId?: string;
};

export function localizedChapter(chapter: LocalizedChapter) {
  if (locale === 'id') {
    return {
      title: chapter.titleId ?? t(chapter.title),
      text: chapter.textId ?? t(chapter.text),
    };
  }
  return { title: chapter.title, text: chapter.text };
}

function translateValue(value: string) {
  const direct = translations[locale][value];
  if (direct !== undefined) return direct;
  const leading = value.match(/^\s*/)?.[0] ?? '';
  const trailing = value.match(/\s*$/)?.[0] ?? '';
  const core = value.slice(leading.length, value.length - trailing.length || undefined);
  return `${leading}${t(core)}${trailing}`;
}

export function applyLanguage(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
    const key = node.dataset.i18n!;
    node.textContent = t(key);
  });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    if (node.parentElement?.closest('[data-no-i18n]')) return;
    if (node.textContent && node.textContent.trim()) {
      const source = originalText.get(node) ?? node.textContent;
      originalText.set(node, source);
      node.textContent = translateValue(source);
    }
  });
  root.querySelectorAll<HTMLElement>('[aria-label], [title], [placeholder]').forEach((node) => {
    for (const attr of ['aria-label', 'title', 'placeholder']) {
      const value = node.getAttribute(attr);
      if (value) {
        const values = originalAttributes.get(node) ?? new Map<string, string>();
        const source = values.get(attr) ?? value;
        values.set(attr, source);
        originalAttributes.set(node, values);
        node.setAttribute(attr, translateValue(source));
      }
    }
  });
  const toggle = root.querySelector<HTMLButtonElement>('#language-toggle');
  if (toggle) {
    toggle.textContent = locale === 'en' ? 'ID' : 'EN';
    toggle.setAttribute('aria-label', locale === 'en' ? 'Ganti ke Bahasa Indonesia' : 'Switch to English');
    toggle.title = toggle.getAttribute('aria-label')!;
  }
  document.documentElement.lang = locale;
}
