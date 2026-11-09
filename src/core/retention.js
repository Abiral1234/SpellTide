import { daysBetween } from './date.js';

/**
 * Decides which anonymous retention events to send on this visit.
 * Day-1 return rate = return_d1 / first_visit; day-7 = return_d7 / first_visit
 * (compare against the first_visit count from 1 or 7 days earlier).
 * @param {{first?: string, d1?: boolean, d7?: boolean}} visits
 */
export function retentionEvents(visits, today) {
  if (!visits?.first) return { visits: { first: today, d1: false, d7: false }, events: ['first_visit'] };
  const next = { ...visits };
  const events = [];
  const age = daysBetween(visits.first, today);
  if (age === 1 && !visits.d1) { next.d1 = true; events.push('return_d1'); }
  if (age === 7 && !visits.d7) { next.d7 = true; events.push('return_d7'); }
  return { visits: next, events };
}
