import { readFileSync } from "fs";
import path from "path";

import { readVoterFile } from "../../helpers/readVoterFile";

const readCsv = (text: string) =>
  readVoterFile({ originalname: "voters.csv", buffer: Buffer.from(text) });

describe("readVoterFile", () => {
  it("reads the email column of an Excel file", async () => {
    const buffer = readFileSync(
      path.join(__dirname, "../fixtures/voters.xlsx"),
    );

    expect(
      await readVoterFile({ originalname: "voters.xlsx", buffer }),
    ).toEqual({
      emails: ["ada@example.com", "Ben@Example.com"],
      skippedCount: 1,
    });
  });

  it("reads the email column of a CSV file, not other columns with emails", async () => {
    const text = [
      "\uFEFFTimestamp,Added by,Email Address",
      '2026-12-01,boss@example.com,"ada@example.com"',
      '"Dec 2, 2026","The ""boss""\nof all", ben@example.com ',
      "",
      "2026-12-03,boss@example.com,not an email",
    ].join("\r\n");

    expect(await readCsv(text)).toEqual({
      emails: ["ada@example.com", "ben@example.com"],
      skippedCount: 1,
    });
  });

  it.each([
    ["a plain list", "ada@example.com\nben@example.com\n"],
    ["semicolons", "Name;Contact\nAda;ada@example.com\nBen;ben@example.com"],
    ["tabs", "Ada\tada@example.com\nBen\tben@example.com"],
  ])("finds the emails without a titled column in %s", async (_kind, text) => {
    expect(await readCsv(text)).toEqual({
      emails: ["ada@example.com", "ben@example.com"],
      skippedCount: 0,
    });
  });

  it.each(["", "Name\nAda"])("finds no emails in %j", async (text) => {
    expect((await readCsv(text)).emails).toEqual([]);
  });

  it.each([
    ["voters.xls", "Upload an Excel (.xlsx) or CSV file"],
    ["voters.xlsx", "This Excel file could not be read"],
  ])("explains why %s can't be used", async (originalname, message) => {
    await expect(
      readVoterFile({ originalname, buffer: Buffer.from("not a spreadsheet") }),
    ).rejects.toMatchObject({ message, statusCode: 400 });
  });
});
