import type { SiteSettings } from "./site";

export const MODES = ["Video call", "Phone", "In-person office visit"] as const;
export const PURPOSES = [
  "Start a SIP",
  "Goal planning assistance",
  "Tax saving (ELSS)",
  "Portfolio review meeting",
  "NRI investing",
  "Other",
] as const;

export function slotsFor(cfg: SiteSettings["booking"]): string[] {
  const toMin = (s: string) => {
    const [h, m] = s.split(":");
    return Number(h ?? 0) * 60 + Number(m ?? 0);
  };
  const out: string[] = [];
  for (let t = toMin(cfg.start); t + 30 <= toMin(cfg.end); t += 30) {
    out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  }
  return out;
}

/** Today's date in India (IST), as YYYY-MM-DD. */
export function istToday(now = Date.now()): string {
  return new Date(now + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Bookable: from tomorrow up to 60 days ahead, on a working day that is not a holiday. */
export function isBookableDay(
  day: string,
  cfg: SiteSettings["booking"],
  today = istToday(),
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  if (day <= today || day > addDays(today, 60)) return false;
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return cfg.days.includes(weekday) && !cfg.holidays.includes(day);
}

export function formatSlot(time: string): string {
  const [h, m] = time.split(":");
  const hour = Number(h ?? 0);
  return `${((hour + 11) % 12) + 1}:${m ?? "00"} ${hour < 12 ? "AM" : "PM"}`;
}

export function icsFor(day: string, time: string, mode: string): string {
  const start = `${day.replaceAll("-", "")}T${time.replace(":", "")}00`;
  const [h, m] = time.split(":");
  const endMin = Number(h ?? 0) * 60 + Number(m ?? 0) + 30;
  const end = `${day.replaceAll("-", "")}T${String(Math.floor(endMin / 60)).padStart(2, "0")}${String(endMin % 60).padStart(2, "0")}00`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Finzen//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${start}@finzen`,
    `DTSTART;TZID=Asia/Kolkata:${start}`,
    `DTEND;TZID=Asia/Kolkata:${end}`,
    "SUMMARY:Call with Finzen",
    `DESCRIPTION:${mode}. Finzen never asks for OTP, PIN or passwords.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
