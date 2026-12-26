import readXlsxFile from "read-excel-file/node";
import isEmail from "validator/lib/isEmail";

import generateCustomError from "../utils/generateCustomError";

export interface VoterFileContents {
  emails: string[];
  /** Rows with something in them, but no usable email address. */
  skippedCount: number;
}

/** Splits CSV text into rows of cells. Cells in quotes may contain separators and line breaks. */
const parseCsv = (text: string): string[][] => {
  // Excel separates with semicolons or tabs in some languages.
  const firstLine = text.split(/\r?\n/, 1)[0];
  const separator =
    [",", ";", "\t"].find((candidate) => firstLine.includes(candidate)) ?? ",";
  const rows: string[][] = [[]];
  let cell = "";
  let isQuoted = false;

  const endCell = () => {
    rows[rows.length - 1].push(cell);
    cell = "";
  };
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (isQuoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else isQuoted = false;
    } else if (char === '"') isQuoted = true;
    else if (char === separator) endCell();
    else if (char === "\n") {
      endCell();
      rows.push([]);
    } else if (char !== "\r") cell += char;
  }
  endCell();
  return rows;
};

/** Reads a spreadsheet's first sheet, whatever kind of file it is in. */
const readRows = async ({
  originalname,
  buffer,
}: Pick<Express.Multer.File, "originalname" | "buffer">): Promise<
  string[][]
> => {
  if (/\.csv$/i.test(originalname)) {
    return parseCsv(buffer.toString("utf8").replace(/^\uFEFF/, ""));
  }
  if (!/\.xlsx$/i.test(originalname)) {
    generateCustomError("Upload an Excel (.xlsx) or CSV file", 400);
  }
  try {
    const rows = await readXlsxFile(buffer);
    return rows.map((row) => row.map((cell) => String(cell ?? "")));
  } catch {
    return generateCustomError("This Excel file could not be read", 400);
  }
};

/**
 * Finds the voters' emails in an Excel or CSV file: those in the column titled "email" or, without
 * such a title, in the first column that has any.
 */
export const readVoterFile = async (
  file: Pick<Express.Multer.File, "originalname" | "buffer">,
): Promise<VoterFileContents> => {
  const rows = (await readRows(file))
    .map((row) => row.map((cell) => cell.trim()))
    .filter((row) => row.some(Boolean));
  const [firstRow = []] = rows;
  const hasTitles = !firstRow.some((cell) => isEmail(cell));
  const titledColumn = hasTitles
    ? firstRow.findIndex((title) => /e-?mail/i.test(title))
    : -1;
  const column =
    titledColumn >= 0
      ? titledColumn
      : Math.min(
          ...rows.map((row) => {
            const index = row.findIndex((cell) => isEmail(cell));
            return index < 0 ? Infinity : index;
          }),
        );

  const voterRows = hasTitles ? rows.slice(1) : rows;
  const emails = voterRows
    .map((row) => row[column] ?? "")
    .filter((cell) => isEmail(cell));
  return { emails, skippedCount: voterRows.length - emails.length };
};

export default readVoterFile;
