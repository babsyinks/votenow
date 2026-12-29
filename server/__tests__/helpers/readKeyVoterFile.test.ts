import { readKeyVoterFile } from "../../helpers/readKeyVoterFile";

const readCsv = (...lines: string[]) =>
  readKeyVoterFile({
    originalname: "voters.csv",
    buffer: Buffer.from(lines.join("\n")),
  });

const ada = { name: "Ada Obi", phone: "08031234567", email: "ada@example.com" };

describe("readKeyVoterFile", () => {
  it("reads the columns by their titles, in any order, with their row numbers", async () => {
    const rows = await readCsv(
      "S/N,E-mail address,Phone No.,Name",
      "1,ada@example.com,08031234567,Ada Obi",
      "",
      "2,,,Ben Eze",
    );
    expect(rows).toEqual([
      { row: 2, ...ada },
      { row: 4, name: "Ben Eze", phone: "", email: "" },
    ]);
  });

  it("joins first names and surnames, and doesn't use usernames", async () => {
    const [voter] = await readCsv(
      "Username,First name,Surname,WhatsApp number,Email",
      "ada99,Ada,Obi,08031234567,ada@example.com",
    );
    expect(voter).toEqual({ row: 2, ...ada });
  });

  it("recognises the details in a file without titles", async () => {
    expect(
      await readCsv(
        "Ada Obi,08031234567,ada@example.com",
        "ben@example.com,Ben Eze,",
      ),
    ).toEqual([
      { row: 1, ...ada },
      { row: 2, name: "Ben Eze", phone: "", email: "ben@example.com" },
    ]);
  });

  it("refuses files without voters or titles it knows", async () => {
    await expect(readCsv("", "")).rejects.toThrow("empty");
    await expect(readCsv("Age,Town", "30,Lagos")).rejects.toThrow(
      "No columns titled Name, Phone or Email",
    );
  });
});
