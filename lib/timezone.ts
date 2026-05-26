import { formatInTimeZone, toZonedTime } from "date-fns-tz";

export const IST_TIMEZONE = "Asia/Kolkata";

export function nowIST(): Date {
  return toZonedTime(new Date(), IST_TIMEZONE);
}

export function formatIST(date: Date | string, fmt = "dd MMM yyyy, hh:mm a"): string {
  return formatInTimeZone(new Date(date), IST_TIMEZONE, fmt);
}

export function startOfDayIST(date = new Date()): Date {
  const ist = toZonedTime(date, IST_TIMEZONE);
  ist.setHours(0, 0, 0, 0);
  return ist;
}

export function startOfMonthIST(date = new Date()): Date {
  const ist = toZonedTime(date, IST_TIMEZONE);
  ist.setDate(1);
  ist.setHours(0, 0, 0, 0);
  return ist;
}
