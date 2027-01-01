import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import axios, { type InternalAxiosRequestConfig } from "axios";
import timerReducer from "features/timer/timerSlice";
import { Provider } from "react-redux";
import { vi } from "vitest";

import ElectionTimerSettings from "../ElectionTimerSettings";

const START = new Date(2099, 7, 10, 10).getTime();
const END = new Date(2099, 7, 11, 17, 30).getTime();
const originalAdapter = axios.defaults.adapter;

/** The dates the server holds for the election. */
let schedule: { startDate?: number; endDate?: number };
/** The message the server refuses changes with, if any. */
let refusal: string;
let changes: { method?: string; url?: string; data: unknown }[];

/** Stands in for the server. */
const adapter = async (config: InternalAxiosRequestConfig) => {
  const { method, url = "" } = config;
  const reply = (status: number, data: unknown) => ({
    status,
    data,
    statusText: "",
    headers: {},
    config,
  });
  if (url.endsWith("/organization/search")) {
    return reply(200, [{ organization_id: "o1", name: "Student Union" }]);
  }
  if (url.includes("/election/organization/")) {
    return reply(200, [
      { election_id: "e1", name: "Executive Council", status: "inActive" },
    ]);
  }
  if (url.endsWith("/timer/status?electionId=e1")) return reply(200, schedule);

  const data = JSON.parse(config.data);
  changes.push({ method, url, data });
  if (refusal) {
    const response = reply(500, { error: { message: refusal } });
    throw Object.assign(new Error("Failed"), { config, response });
  }
  return reply(200, method === "delete" ? {} : data);
};

const click = async (name: string | RegExp) =>
  fireEvent.click(await screen.findByRole("button", { name }));

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const openSchedule = async () => {
  render(
    <Provider store={configureStore({ reducer: { timer: timerReducer } })}>
      <ElectionTimerSettings />
    </Provider>,
  );
  type("Organization name", "union");
  await click("Search");
  await click("Student Union");
  await click("Continue");
  await click(/^Executive Council/);
  await click("Continue");
};

const fillDates = () => {
  type("Start day", "2099-08-10");
  type("Start time", "10:00");
  type("End day", "2099-08-11");
  type("End time", "17:30");
};

describe("ElectionTimerSettings", () => {
  beforeEach(() => {
    schedule = {};
    refusal = "";
    changes = [];
    axios.defaults.adapter = adapter as typeof axios.defaults.adapter;
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
    vi.restoreAllMocks();
  });

  it("sets the chosen election's schedule once every date is filled in", async () => {
    await openSchedule();
    expect(
      screen.getByRole("heading", { name: "Set the election schedule" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Set schedule" })).toBeDisabled();

    fillDates();
    await click("Set schedule");
    expect(
      await screen.findByText("The schedule was set."),
    ).toBeInTheDocument();
    expect(changes).toEqual([
      {
        method: "post",
        url: "/api/v1/timer/set",
        data: { startDate: START, endDate: END, election_id: "e1" },
      },
    ]);
    expect(screen.getByText("10 August 2099")).toBeInTheDocument();
    expect(screen.getByText("5:30 pm")).toBeInTheDocument();
  });

  it("can't be set while the dates don't make sense", async () => {
    await openSchedule();
    fillDates();
    type("End day", "2099-08-09");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The election has to end after it starts.",
    );
    expect(screen.getByRole("button", { name: "Set schedule" })).toBeDisabled();
  });

  it("shows an existing schedule and cancels it", async () => {
    schedule = { startDate: START, endDate: END };
    await openSchedule();
    expect(await screen.findByText("11 August 2099")).toBeInTheDocument();

    await click("Cancel schedule");
    expect(
      await screen.findByText("The schedule was cancelled."),
    ).toBeInTheDocument();
    expect(changes).toEqual([
      {
        method: "delete",
        url: "/api/v1/timer/cancel",
        data: { election_id: "e1" },
      },
    ]);
    expect(screen.getByLabelText("Start day")).toHaveValue("");
  });

  it("says why the schedule could not be set, and keeps the dates", async () => {
    refusal = "Database is down";
    await openSchedule();
    fillDates();
    await click("Set schedule");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(screen.getByLabelText("Start day")).toHaveValue("2099-08-10");
    type("End time", "18:00");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says why the schedule could not be cancelled", async () => {
    schedule = { startDate: START, endDate: END };
    refusal = "Database is down";
    await openSchedule();
    await click("Cancel schedule");
    expect(await screen.findByRole("alert")).toHaveTextContent(refusal);
    expect(screen.getByText("11 August 2099")).toBeInTheDocument();
  });
});
