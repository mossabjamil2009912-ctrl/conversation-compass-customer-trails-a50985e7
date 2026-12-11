import { describe, expect, it } from "vitest";
import { alarmAr, shiftDate } from "@/components/monitoring/station/station-utils";

describe("station chart dates", () => {
  it("moves across month and year boundaries", () => {
    expect(shiftDate("day", "2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDate("month", "2026-01", -1)).toBe("2025-12");
    expect(shiftDate("year", "2026", 1)).toBe("2027");
  });
  it("translates Solis alarms to Arabic", () => {
    expect(alarmAr("Gen-Start-Fail")).toContain("فشل تشغيل المولد");
  });
});
