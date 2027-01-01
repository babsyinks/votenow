interface ScheduleFields {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

/**
 * Turns the days and times typed into the form into timestamps, in the admin's own time zone.
 * The dates are null until every field is filled in, and problem says why they can't be used.
 */
export default function readSchedule({
  startDate,
  startTime,
  endDate,
  endTime,
}: ScheduleFields) {
  if (!startDate || !startTime || !endDate || !endTime) {
    return { dates: null, problem: "" };
  }
  const dates = {
    startDate: new Date(`${startDate}T${startTime}`).getTime(),
    endDate: new Date(`${endDate}T${endTime}`).getTime(),
  };
  if (dates.startDate < Date.now()) {
    return { dates, problem: "The election can't start in the past." };
  }
  if (dates.endDate <= dates.startDate) {
    return { dates, problem: "The election has to end after it starts." };
  }
  return { dates, problem: "" };
}
