import './styles/main.css';
import './styles/motion.css';
import { setupInvitationMotion, setupHeroZoom, setupReadingMotion, animateChapter } from './motion/invitation-motion';
import { shell } from './components/shell';
import { sections } from './components/sections';
import { asset, invitation } from './data/invitation';
import { supabase } from './utils/supabase';

const root=document.querySelector<HTMLDivElement>('#app')!;
root.innerHTML=shell(sections());
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const params=new URLSearchParams(location.search);
const guest=(params.get('to')||'Our Guest').trim().slice(0,100)||'Our Guest';
document.querySelectorAll<HTMLElement>('[data-guest]').forEach(node=>{node.textContent=guest;});
if(params.has('to'))el<HTMLInputElement>('guest-name').value=guest;
const music=el<HTMLAudioElement>('music'),musicControl=el<HTMLButtonElement>('music-control');
if(invitation.audioUrl){music.src=invitation.audioUrl;musicControl.addEventListener('click',()=>{if(music.paused)void music.play().catch(()=>{});else music.pause();});music.addEventListener('play',()=>{musicControl.setAttribute('aria-label','Pause music');musicControl.textContent='♫';});music.addEventListener('pause',()=>{musicControl.setAttribute('aria-label','Play music');musicControl.textContent='♪';});}
setupHeroZoom();
setupReadingMotion();
setupInvitationMotion(() => {
  if(invitation.audioUrl){musicControl.hidden=false;void music.play().catch(()=>{});}
});
let chapter=0;
function setChapter(index:number){const previousChapter=chapter;chapter=Math.max(0,Math.min(invitation.chapters.length-1,index));const item=invitation.chapters[chapter];el<HTMLImageElement>('story-image').src=asset(item.image);el('story-title').textContent=item.title;el('story-copy').textContent=item.text;document.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach((button,i)=>{button.setAttribute('aria-selected',String(i===chapter));button.tabIndex=i===chapter?0:-1;});el<HTMLButtonElement>('story-prev').disabled=chapter===0;el<HTMLButtonElement>('story-next').disabled=chapter===invitation.chapters.length-1;if(chapter!==previousChapter)animateChapter(chapter>previousChapter?1:-1);}
el('story-prev').addEventListener('click',()=>setChapter(chapter-1));el('story-next').addEventListener('click',()=>setChapter(chapter+1));document.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach(button=>{button.addEventListener('click',()=>setChapter(Number(button.dataset.chapter)));button.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();setChapter(chapter+(event.key==='ArrowRight'?1:-1));document.querySelector<HTMLButtonElement>(`[data-chapter="${chapter}"]`)?.focus();}});});setChapter(0);
const dialog=el<HTMLDialogElement>('lightbox'),dialogImage=el<HTMLImageElement>('lightbox-image');const previous=dialog.querySelector<HTMLButtonElement>('.lightbox-prev')!,next=dialog.querySelector<HTMLButtonElement>('.lightbox-next')!;let photoIndex=0,photoList:string[]=[],returnFocus:HTMLElement|null=null;
function showPhoto(){dialogImage.src=asset(photoList[photoIndex]);el('lightbox-count').textContent=photoList.length>1?`${photoIndex+1} / ${photoList.length}`:'';previous.hidden=next.hidden=photoList.length<2;}
function openPhoto(list:string[],index:number){returnFocus=document.activeElement as HTMLElement;photoList=list;photoIndex=index;showPhoto();dialog.showModal();document.body.classList.add('modal-open');dialog.querySelector<HTMLButtonElement>('.lightbox-close')?.focus();}
function changePhoto(delta:number){photoIndex=(photoIndex+delta+photoList.length)%photoList.length;showPhoto();}
function closePhoto(){dialog.close();}
dialog.querySelector('.lightbox-close')!.addEventListener('click',closePhoto);previous.addEventListener('click',()=>changePhoto(-1));next.addEventListener('click',()=>changePhoto(1));dialog.addEventListener('click',event=>{if(event.target===dialog)closePhoto();});dialog.addEventListener('keydown',event=>{if(photoList.length<2)return;if(event.key==='ArrowRight')changePhoto(1);if(event.key==='ArrowLeft')changePhoto(-1);});dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');returnFocus?.focus({preventScroll:true});});
document.querySelectorAll<HTMLButtonElement>('[data-photo]').forEach(button=>button.addEventListener('click',()=>openPhoto(invitation.photos,Number(button.dataset.photo))));
const toggle=el<HTMLButtonElement>('gift-toggle'),giftContent=el('gift-content');if(invitation.gift){const gift=invitation.gift;giftContent.innerHTML='';const bank=document.createElement('p');bank.textContent=`Bank ${gift.bank}`;const account=document.createElement('p');account.className='gift-account';account.textContent=gift.account;const holder=document.createElement('p');holder.textContent=`Atas nama ${gift.holder}`;const copy=document.createElement('button');copy.className='text-link';copy.textContent='Salin nomor rekening';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(gift.account);copy.textContent='Tersalin';}catch{copy.textContent='Gagal menyalin';}});const close=document.createElement('button');close.id='gift-close';close.className='text-link';close.textContent='Tutup';giftContent.append(bank,account,holder,copy,close);}
function setGift(state:boolean){giftContent.hidden=!state;toggle.setAttribute('aria-expanded',String(state));}toggle.addEventListener('click',()=>setGift(giftContent.hidden));el('gift-close').addEventListener('click',()=>{setGift(false);toggle.focus();});
function countdown(){let seconds=Math.max(0,Math.floor((new Date(invitation.eventDate).getTime()-Date.now())/1000));const values={days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60};for(const [name,value] of Object.entries(values)){const node=document.querySelector(`[data-count="${name}"]`);if(node)node.textContent=String(value).padStart(name==='days'?3:2,'0');}}countdown();setInterval(countdown,1000);
el('remind-event').addEventListener('click',()=>{const stamp=new Date(invitation.eventDate).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const contents=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Wedding Invitation//EN\r\nBEGIN:VEVENT\r\nUID:evelina-kevin-wedding@invitation.local\r\nDTSTAMP:${stamp}\r\nDTSTART:${stamp}\r\nSUMMARY:Al Farisi & Azlia Wedding\r\nLOCATION:${invitation.venue}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;const url=URL.createObjectURL(new Blob([contents],{type:'text/calendar'}));const link=document.createElement('a');link.href=url;link.download='wedding.ics';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
el<HTMLFormElement>('rsvp-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const status = el('form-status');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const values = new FormData(form);
  const guestName = String(values.get('name') || '').trim();
  const attendance = values.get('attendance');
  const wish = String(values.get('wish') || '').trim();
  if (!guestName || (attendance !== 'attending' && attendance !== 'not-attending')) {
    status.textContent = 'RSVP belum dapat dikirim. Periksa nama dan status kehadiran.';
    return;
  }
  if (!supabase) {
    status.textContent = 'RSVP belum aktif. Konfigurasi Supabase belum terbaca.';
    return;
  }
  if (submit) submit.disabled = true;
  status.textContent = 'Mengirim konfirmasi...';
  try {
    await supabase.submit({ guest_name: guestName, attendance, wish });
    status.textContent = 'Terima kasih. Konfirmasi Anda sudah terkirim.';
    form.reset();
  } catch {
    status.textContent = 'Konfirmasi belum terkirim. Silakan coba lagi.';
  } finally {
    if (submit) submit.disabled = false;
  }
});
