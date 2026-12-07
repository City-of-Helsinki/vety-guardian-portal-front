// date-fns is a direct dependency here so this import doesn't rely on hds-react's
// transitive copy, but it's pinned to 2.30.0 to match hds-react's own dependency
// (see hds-react/package.json) — a newer major here would install a second, separate
// copy of date-fns alongside the one hds-react already bundles for DateInput.
import { format, intervalToDuration, isValid, parseISO } from 'date-fns';

export const ISO_DATE_FORMAT = 'yyyy-MM-dd';
export const DISPLAY_DATE_FORMAT = 'd.M.yyyy';

export const isValidDate = isValid;

export const dateToIso = (date: Date): string => format(date, ISO_DATE_FORMAT);

export const isoToDate = (iso?: string | null): Date | undefined => {
  if (!iso) {
    return undefined;
  }
  const parsed = parseISO(iso);
  return isValid(parsed) ? parsed : undefined;
};

export const isoToDisplay = (iso?: string | null): string => {
  if (!iso) {
    return '';
  }
  const parsed = parseISO(iso);
  return isValid(parsed) ? format(parsed, DISPLAY_DATE_FORMAT) : '';
};

const helsinkiDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Helsinki',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Date of an ISO timestamp in Helsinki time as "yyyy-MM-dd", e.g. "2026-10-20T22:30:00Z" -> "2026-10-21". */
export const isoToHelsinkiIsoDate = (iso?: string | null): string => {
  if (!iso) {
    return '';
  }
  const parsed = parseISO(iso);
  if (!isValid(parsed)) {
    return '';
  }
  const parts = Object.fromEntries(
    helsinkiDateFormat.formatToParts(parsed).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
};

/** Age in full years and months, e.g. { years: 1, months: 8 }. Undefined for a missing or invalid date. */
export const ageFromIso = (
  iso?: string | null,
): { years: number; months: number } | undefined => {
  if (!iso) {
    return undefined;
  }
  const parsed = parseISO(iso);
  if (!isValid(parsed)) {
    return undefined;
  }
  const { years = 0, months = 0 } = intervalToDuration({
    start: parsed,
    end: new Date(),
  });
  return { years, months };
};
