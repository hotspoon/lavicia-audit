type CountdownUnit = 'days' | 'hours' | 'minutes' | 'seconds';

const units: CountdownUnit[] = ['days', 'hours', 'minutes', 'seconds'];

function getCountdownValues(eventDate: string) {
  const seconds = Math.max(
    0,
    Math.floor((new Date(eventDate).getTime() - Date.now()) / 1000),
  );

  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}

export function updateCountdown(eventDate: string, root: ParentNode = document) {
  const values = getCountdownValues(eventDate);

  for (const unit of units) {
    const node = root.querySelector<HTMLElement>(`[data-count="${unit}"]`);
    if (node) {
      node.textContent = String(values[unit]).padStart(unit === 'days' ? 3 : 2, '0');
    }
  }
}

export function startCountdown(eventDate: string, root: ParentNode = document) {
  updateCountdown(eventDate, root);
  return window.setInterval(() => updateCountdown(eventDate, root), 1000);
}
