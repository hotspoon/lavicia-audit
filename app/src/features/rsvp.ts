import type { Rsvp } from '../utils/supabase';

type RsvpClient = {
  submit(rsvp: Rsvp): Promise<void>;
};

export function setupRsvp(client: RsvpClient | null) {
  const form = document.getElementById('rsvp-form') as HTMLFormElement;
  const status = document.getElementById('form-status')!;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const values = new FormData(form);
    const guestName = String(values.get('name') || '').trim();
    const attendance = values.get('attendance');
    const wish = String(values.get('wish') || '').trim();

    if (!guestName || (attendance !== 'attending' && attendance !== 'not-attending')) {
      status.textContent = 'RSVP belum dapat dikirim. Periksa nama dan status kehadiran.';
      return;
    }

    if (!client) {
      status.textContent = 'RSVP belum aktif. Konfigurasi Supabase belum terbaca.';
      return;
    }

    if (submit) submit.disabled = true;
    status.textContent = 'Mengirim konfirmasi...';

    try {
      await client.submit({
        guest_name: guestName,
        attendance,
        wish,
      });
      status.textContent = 'Terima kasih. Konfirmasi Anda sudah terkirim.';
      form.reset();
    } catch {
      status.textContent = 'Konfirmasi belum terkirim. Silakan coba lagi.';
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
