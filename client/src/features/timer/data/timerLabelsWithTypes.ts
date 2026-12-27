interface TimerLabelWithType {
  label: string;
  type: "date" | "time";
}

const timerLabelsWithTypes: TimerLabelWithType[] = [
  {
    label: "Start day",
    type: "date",
  },
  {
    label: "Start time",
    type: "time",
  },
  {
    label: "End day",
    type: "date",
  },
  {
    label: "End time",
    type: "time",
  },
];

export default timerLabelsWithTypes;
