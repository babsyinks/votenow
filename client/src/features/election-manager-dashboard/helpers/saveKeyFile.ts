import type { HandedOverKey } from "features/election-manager-dashboard/types/keyVoter.type";
import type { Column } from "write-excel-file/browser";

const COLUMNS: { title: string; field: keyof HandedOverKey; width: number }[] =
  [
    { title: "Name", field: "name", width: 24 },
    { title: "Phone", field: "phone", width: 18 },
    { title: "Email", field: "email", width: 28 },
    { title: "Voter ID", field: "voterId", width: 12 },
    { title: "Key", field: "key", width: 12 },
    { title: "Personal link", field: "link", width: 48 },
    { title: "Message", field: "message", width: 60 },
  ];

/** Saves voters' codes on this device as an Excel file. */
export const saveKeyFile = async (
  electionName: string,
  keys: HandedOverKey[],
) => {
  // Only managers who download keys need this, so it isn't loaded before.
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const columns = COLUMNS.map(
    ({ title, field, width }): Column<HandedOverKey> => ({
      header: { value: title, fontWeight: "bold" },
      // As text, or Excel would show phone numbers like 2.34803E+12.
      cell: (key) => ({ value: key[field] ?? "", type: String, format: "@" }),
      width,
    }),
  );
  const fileName = electionName.replace(/[^\p{L}\p{N} -]/gu, "").trim();
  await writeXlsxFile(keys, { columns }).toFile(`${fileName} keys.xlsx`);
};
