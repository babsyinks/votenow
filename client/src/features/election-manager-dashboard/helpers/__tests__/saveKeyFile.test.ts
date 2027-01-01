import type { HandedOverKey } from "features/election-manager-dashboard/types/keyVoter.type";
import { vi } from "vitest";
import writeXlsxFile from "write-excel-file/browser";

import { saveKeyFile } from "../saveKeyFile";

const toFile = vi.hoisted(() => vi.fn());
vi.mock("write-excel-file/browser", () => ({
  default: vi.fn(() => ({ toFile })),
}));

const key: HandedOverKey = {
  name: null,
  phone: "+2348031234567",
  email: null,
  voterId: "48217730",
  key: "K7PM-9QXT",
  link: "https://vote.example.com/a/vote#48217730-K7PM9QXT",
  message: "Vote now",
};

describe("saveKeyFile", () => {
  it("saves every value as text, so Excel doesn't change numbers", async () => {
    await saveKeyFile("Exec: 2026/27", [key]);
    const [rows, options] = vi.mocked(writeXlsxFile).mock
      .calls[0] as unknown as [
      HandedOverKey[],
      { columns: { cell: (key: HandedOverKey) => object }[] },
    ];
    expect(rows).toEqual([key]);
    const cells = options.columns.map(({ cell }) => cell(key));
    expect(cells).toEqual(
      ["", key.phone, "", key.voterId, key.key, key.link, key.message].map(
        (value) => ({ value, type: String, format: "@" }),
      ),
    );
    // Windows doesn't allow ":" and "/" in file names.
    expect(toFile).toHaveBeenCalledWith("Exec 202627 keys.xlsx");
  });
});
