import { toInternationalNumber } from "../../helpers/phoneNumber";

describe("toInternationalNumber", () => {
  it.each([
    "08031234567",
    "8031234567",
    "2348031234567",
    "+2348031234567",
    "0803 123 4567",
    "0803-123-4567",
    "Tel: 0803 123 4567",
  ])("reads %s as a Nigerian number", (text) => {
    expect(toInternationalNumber(text)).toBe("+2348031234567");
  });

  it("keeps the country of numbers that have a country code", () => {
    expect(toInternationalNumber("+44 20 7946 0958")).toBe("+442079460958");
  });

  it.each(["", "1", "2026", "Hall 3", "8.03E+09", "0803123456", "Ada Obi"])(
    "refuses %j",
    (text) => {
      expect(toInternationalNumber(text)).toBeNull();
    },
  );
});
