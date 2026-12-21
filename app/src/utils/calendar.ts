export function downloadCalendar(eventDate: string, venue: string) {
  const stamp = new Date(eventDate)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
  const contents = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    'UID:evelina-kevin-wedding@invitation.local',
    `DTSTAMP:${stamp}`,
    `DTSTART:${stamp}`,
    'SUMMARY:Al Farisi & Azlia Wedding',
    `LOCATION:${venue}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/calendar' }));
  const link = document.createElement('a');

  link.href = url;
  link.download = 'wedding.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
