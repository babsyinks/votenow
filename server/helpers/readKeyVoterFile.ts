import isEmail from "validator/lib/isEmail";

import { toInternationalNumber } from "./phoneNumber";
import { readRows, type VoterFile } from "./readVoterFile";
import generateCustomError from "../utils/generateCustomError";

/** A voter's details as someone typed them, not checked yet. */
export interface TypedKeyVoter {
  name: string;
  phone: string;
  email: string;
}

export interface KeyVoterRow extends TypedKeyVoter {
  /** Where they are in the spreadsheet, counted from 1 as Excel does. */
  row: number;
}

const TITLES: Record<keyof TypedKeyVoter, RegExp> = {
  // First names and surnames can have their own columns.
  name: /^(?!.*user).*name/i,
  phone: /phone|mobile|whats\s?app|gsm|\btel/i,
  email: /e-?mail/i,
};

const isPhone = (cell: string) => toInternationalNumber(cell) !== null;

/** Finds the details in a row of a file without titles by what they look like. */
const readUntitledRow = (cells: string[]): TypedKeyVoter => {
  const email = cells.find((cell) => isEmail(cell)) ?? "";
  const phone = cells.find((cell) => isPhone(cell)) ?? "";
  const name = cells.find(
    (cell) => cell !== email && cell !== phone && /\p{L}/u.test(cell),
  );
  return { name: name ?? "", phone, email };
};

/** Makes a reader for rows under the given titles. */
const readTitledRow = (titles: string[]) => {
  const columns = Object.fromEntries(
    Object.entries(TITLES).map(([field, pattern]) => [
      field,
      titles.flatMap((title, index) => (pattern.test(title) ? [index] : [])),
    ]),
  ) as Record<keyof TypedKeyVoter, number[]>;
  if (Object.values(columns).every((indexes) => indexes.length === 0)) {
    generateCustomError(
      "No columns titled Name, Phone or Email were found in this file",
      400,
    );
  }

  const getCells = (cells: string[], field: keyof TypedKeyVoter) =>
    columns[field].map((index) => cells[index]).filter(Boolean);
  return (cells: string[]): TypedKeyVoter => ({
    name: getCells(cells, "name").join(" "),
    phone: getCells(cells, "phone")[0] ?? "",
    email: getCells(cells, "email")[0] ?? "",
  });
};

/**
 * Reads the voters in an Excel or CSV file. Its first row can have titles, such as "Name", "Phone"
 * and "Email".
 */
export const readKeyVoterFile = async (
  file: VoterFile,
): Promise<KeyVoterRow[]> => {
  const rows = (await readRows(file))
    .map((cells, index) => ({
      row: index + 1,
      cells: cells.map((cell) => cell.trim()),
    }))
    .filter(({ cells }) => cells.some(Boolean));
  if (rows.length === 0) generateCustomError("This file is empty", 400);

  const [{ cells: firstCells }] = rows;
  const hasTitles = !firstCells.some((cell) => isEmail(cell) || isPhone(cell));
  const readRow = hasTitles ? readTitledRow(firstCells) : readUntitledRow;
  return rows
    .slice(hasTitles ? 1 : 0)
    .map(({ row, cells }) => ({ row, ...readRow(cells) }));
};

export default readKeyVoterFile;
