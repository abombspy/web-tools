import { describe, expect, it } from "vitest";
import { getSuneungSchedule } from "@/lib/rates";
import { calculateSuneungDday, findUpcomingExam, formatDday } from "./suneung-d-day";

describe("suneung-d-day", () => {
  const exams = getSuneungSchedule().exams;

  it("다가오는 수능을 찾는다", () => {
    expect(findUpcomingExam(exams, "2026-12-08")?.examDate).toBe("2027-11-18");
    expect(findUpcomingExam(exams, "2027-11-18")?.academicYear).toBe(2028);
    expect(findUpcomingExam(exams, "2027-11-19")).toBeNull();
  });

  it("남은 날·공부 시간", () => {
    const r = calculateSuneungDday({ examDate: "2027-11-18", asOf: "2026-12-08", studyHoursPerDay: 5, restDaysPerWeek: 1 });
    expect(r.daysLeft).toBe(345);
    expect(r.weeksLeft).toBe(49);
    expect(r.studyDays).toBe(295); // 345 × 6/7 = 295.7
    expect(r.totalStudyHours).toBe(1475);
  });

  it("D-day 표기", () => {
    expect(formatDday(100)).toBe("D-100");
    expect(formatDday(0)).toBe("D-Day");
    expect(formatDday(-3)).toBe("D+3");
  });
});
