import {
  SMS_LENGTH,
  buildPersonalLink,
  buildShareText,
  buildSmsText,
  buildVoterEmail,
} from "../../helpers/voterMessage";

const details = {
  electionName: "Executive Election",
  shortLink: "https://votenow.ng/Ab3dE6gH",
  voterCode: "48217730",
  key: "K7PM9QXT",
};
const link = "https://votenow.ng/Ab3dE6gH/vote#48217730-K7PM9QXT";

describe("voter messages", () => {
  it("puts the codes after # so that servers never see them", () => {
    expect(buildPersonalLink(details)).toBe(link);
    expect(new URL(link).pathname + new URL(link).search).toBe(
      "/Ab3dE6gH/vote",
    );
  });

  it("fits the link and both codes in one SMS, whatever the election's name", () => {
    const text = buildSmsText(details);
    expect(text).toContain(link);
    expect(text).toContain("Voter ID 48217730, Key K7PM-9QXT");
    expect(text).toMatch(/^Executive Election: vote at/);

    ["Élection générale ".repeat(20), "选举", "“Best” 🗳️ {vote}"].forEach(
      (electionName) => {
        const other = buildSmsText({ ...details, electionName });
        expect(other.length).toBeLessThanOrEqual(SMS_LENGTH);
        // Any other character makes the provider charge for more than one SMS.
        expect(other).toMatch(/^[A-Za-z0-9 .,:;#'&()/-]+$/);
        expect(other).toContain(link);
      },
    );
  });

  it("explains both ways to vote in a message for WhatsApp", () => {
    const text = buildShareText(details);
    [link, "Voter ID: 48217730", "Key: K7PM-9QXT"].forEach((part) =>
      expect(text).toContain(part),
    );
  });

  it("keeps HTML in names from ending up in the email", () => {
    const { subject, htmlContent } = buildVoterEmail({
      ...details,
      electionName: 'Exec <a href="https://bad.example">win</a>',
      voterName: "<b>Ada</b>",
    });
    expect(subject).toBe('Vote in Exec <a href="https://bad.example">win</a>');
    expect(htmlContent).toContain(link);
    expect(htmlContent).toContain("K7PM-9QXT");
    expect(htmlContent).not.toContain('<a href="https://bad.example"');
    expect(htmlContent).not.toContain("<b>Ada</b>");
  });
});
