export function formatInTimezone(date: Date, tz: string): string {
  return date.toLocaleString('en-US', { timeZone: tz });
}
