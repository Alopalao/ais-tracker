// "Add to my calendar": an .ics file (Apple/Outlook) and a Google Calendar link.

type CalendarEvent = {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
  room: string | null;
  public_description: string | null;
};

const utcStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function googleCalendarUrl(ev: CalendarEvent) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${utcStamp(ev.starts_at)}/${utcStamp(ev.ends_at)}`,
    location: ev.room ?? "",
    details: ev.public_description ?? "",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export const icsUrl = (eventId: string) => `/api/events/${eventId}/ics`;

const escapeIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (c) => `\\${c}`);

export function buildIcs(ev: CalendarEvent) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AIS Tracker//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${ev.id}@ais-tracker`,
    `DTSTAMP:${utcStamp(new Date().toISOString())}`,
    `DTSTART:${utcStamp(ev.starts_at)}`,
    `DTEND:${utcStamp(ev.ends_at)}`,
    `SUMMARY:${escapeIcs(ev.title)}`,
    ev.room ? `LOCATION:${escapeIcs(ev.room)}` : "",
    ev.public_description ? `DESCRIPTION:${escapeIcs(ev.public_description)}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean).join("\r\n");
}
