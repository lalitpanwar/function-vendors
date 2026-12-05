const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// "Today" as a Date normalized to this IST calendar day's midnight instant —
// used as the day-boundary key for daily-limit features (e.g. contact reveal
// credits), so the reset happens at midnight IST regardless of server timezone.
export function getISTDateOnly() {
  const istNow = new Date(Date.now() + IST_OFFSET_MS);
  const istMidnightUTC = Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate());
  return new Date(istMidnightUTC - IST_OFFSET_MS);
}

// "2026-10-31": the IST calendar day of any date/ISO string. Day keys compare
// correctly as plain strings, so two dates can be checked for "same day / later day".
export function getISTDayKey(value) {
  return new Date(new Date(value).getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}
