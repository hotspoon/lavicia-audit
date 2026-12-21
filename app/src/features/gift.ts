import type { GiftDetails } from '../data/invitation';

export function setupGift(gift: GiftDetails | null) {
  const toggle = document.getElementById('gift-toggle') as HTMLButtonElement;
  const giftContent = document.getElementById('gift-content')!;

  if (gift) {
    giftContent.innerHTML = '';

    const bank = document.createElement('p');
    bank.textContent = `Bank ${gift.bank}`;

    const account = document.createElement('p');
    account.className = 'gift-account';
    account.textContent = gift.account;

    const holder = document.createElement('p');
    holder.textContent = `Atas nama ${gift.holder}`;

    const copy = document.createElement('button');
    copy.className = 'text-link';
    copy.textContent = 'Salin nomor rekening';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(gift.account);
        copy.textContent = 'Tersalin';
      } catch {
        copy.textContent = 'Gagal menyalin';
      }
    });

    const close = document.createElement('button');
    close.id = 'gift-close';
    close.className = 'text-link';
    close.textContent = 'Tutup';

    giftContent.append(bank, account, holder, copy, close);
  }

  function setGift(state: boolean) {
    giftContent.hidden = !state;
    toggle.setAttribute('aria-expanded', String(state));
  }

  toggle.addEventListener('click', () => setGift(giftContent.hidden));
  document.getElementById('gift-close')!.addEventListener('click', () => {
    setGift(false);
    toggle.focus();
  });
}
