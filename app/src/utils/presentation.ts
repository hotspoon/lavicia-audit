import type { Invitation, WeddingEvent } from '../data/invitation';

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));

export function formatDate(value: string, timeZone: string) {
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone }).format(new Date(value));
}

export function formatTime(value: string, timeZone: string) {
  return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(new Date(value));
}

export function countdownParts(target: string, now = Date.now()) {
  const seconds = Math.max(0, Math.floor((Date.parse(target) - now) / 1000));
  return { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
}

const icsEscape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/([,;])/g, '\\$1');
const icsDate = (value: string | number) => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function createCalendar(event: WeddingEvent, names: Invitation['names'], now = Date.now()) {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Personal Wedding Invitation//ID', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${icsDate(event.start)}-${encodeURIComponent(event.title)}@personal-wedding`,
    `DTSTAMP:${icsDate(now)}`, `DTSTART:${icsDate(event.start)}`,
    ...(event.end ? [`DTEND:${icsDate(event.end)}`] : []),
    `SUMMARY:${icsEscape(`${event.title} ${names.join(' & ')}`)}`,
    `LOCATION:${icsEscape(`${event.venue}, ${event.address}`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

export function safeUrl(value: string) {
  if (/[\\\x00-\x20]/.test(value)) throw new Error('Invalid characters in URL.');
  if (/^\/(?!\/)/.test(value)) return escapeHtml(value);
  if (/^https:\/\//i.test(value)) {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return escapeHtml(value);
  }
  throw new Error('Use a local absolute path or an HTTPS URL for media and links.');
}
