// Dates are stored in UTC and always SHOWN in Bangladesh time (Asia/Dhaka).
const dhakaFormat = new Intl.DateTimeFormat("bn-BD", {
  timeZone: "Asia/Dhaka",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatDhaka(date: Date | string): string {
  return dhakaFormat.format(typeof date === "string" ? new Date(date) : date);
}
