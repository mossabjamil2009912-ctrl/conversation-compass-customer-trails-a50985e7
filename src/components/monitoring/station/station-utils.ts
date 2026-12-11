export type Range = "day" | "month" | "year" | "total";

export function todayFor(r: Range, now = new Date()): string {
  const iso = new Date(now.getTime() + 3 * 3.6e6).toISOString(); // Yemen time
  return r === "day" ? iso.slice(0, 10) : r === "month" ? iso.slice(0, 7) : r === "year" ? iso.slice(0, 4) : "";
}

export function shiftDate(r: Range, date: string, by: number): string {
  if (r === "year") return String(Number(date) + by);
  if (r === "month") { const [y, m] = date.split("-").map(Number); const d = new Date(Date.UTC(y!, m! - 1 + by, 1)); return d.toISOString().slice(0, 7); }
  if (r === "day") { const d = new Date(date + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + by); return d.toISOString().slice(0, 10); }
  return date;
}

const AR: [RegExp, string][] = [
  [/gen.*start.*fail/i, "فشل تشغيل المولد"], [/grid.*(lost|loss)|no.?grid/i, "انقطاع الشبكة"], [/over.?temp/i, "ارتفاع الحرارة"],
  [/bat.*(low|under)/i, "انخفاض جهد البطارية"], [/bat.*over/i, "ارتفاع جهد البطارية"], [/bat.*(comm|bms)/i, "خلل اتصال البطارية"],
  [/iso|insulation/i, "خلل عزل الألواح"], [/over.?load/i, "حمل زائد"], [/offline|comm/i, "انقطاع الاتصال"], [/fan/i, "عطل المروحة"],
  [/over.?volt/i, "ارتفاع الجهد"], [/under.?volt/i, "انخفاض الجهد"], [/freq/i, "خلل التردد"], [/arc/i, "قوس كهربائي"],
];
export function alarmAr(msg: string): string {
  const hit = AR.find(([re]) => re.test(msg));
  return hit ? `${hit[1]} (${msg})` : msg || "تنبيه";
}
