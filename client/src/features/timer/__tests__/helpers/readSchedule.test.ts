import readSchedule from "features/timer/helpers/readSchedule";
import { vi } from "vitest";

const fields = {
  startDate: "2030-08-10",
  startTime: "10:00",
  endDate: "2030-08-11",
  endTime: "17:30",
};

describe("readSchedule", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 7, 9, 8));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("has no dates and no problem until every field is filled in", () => {
    expect(readSchedule({ ...fields, endTime: "" })).toEqual({
      dates: null,
      problem: "",
    });
  });

  it("reads the dates in the local time zone", () => {
    expect(readSchedule(fields)).toEqual({
      dates: {
        startDate: new Date(2030, 7, 10, 10).getTime(),
        endDate: new Date(2030, 7, 11, 17, 30).getTime(),
      },
      problem: "",
    });
  });

  it("refuses an election that starts in the past", () => {
    expect(readSchedule({ ...fields, startDate: "2030-08-08" }).problem).toBe(
      "The election can't start in the past.",
    );
  });

  it("refuses an election that ends before or as it starts", () => {
    const problem = "The election has to end after it starts.";
    expect(readSchedule({ ...fields, endDate: "2030-08-09" }).problem).toBe(
      problem,
    );
    expect(
      readSchedule({ ...fields, endDate: "2030-08-10", endTime: "10:00" })
        .problem,
    ).toBe(problem);
  });
});
