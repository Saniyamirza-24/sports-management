export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', { dateStyle: 'medium' });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function daysUntil(date: string | Date): number {
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400_000);
}

export function isPast(date: string | Date): boolean {
  return new Date(date) < new Date();
}
