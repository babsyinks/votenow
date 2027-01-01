import { sanitizeRichText } from "../../helpers/sanitizeRichText";

describe("sanitizeRichText", () => {
  it("keeps everything the text editor can make", () => {
    const html =
      "<h3>Education</h3><h4>University</h4>" +
      "<p><strong>BSc</strong>, <em>2011</em><br />with <u>honours</u></p>" +
      "<ul><li><p>Ran the clinic</p></li></ul><ol><li><p>First</p></li></ol>" +
      '<p><span style="color:#b91c1c">Hardship fund</span></p>';
    expect(sanitizeRichText(html)).toBe(html);
  });

  it.each([
    ["<p>Hi<script>steal()</script></p>", "<p>Hi</p>"],
    ['<p onclick="steal()">Hi</p>', "<p>Hi</p>"],
    ['<img src="x" onerror="steal()" /><p>Hi</p>', "<p>Hi</p>"],
    ['<a href="javascript:steal()">Hi</a>', "Hi"],
    ["<p>Hi</p><style>body{display:none}</style>", "<p>Hi</p>"],
    [
      '<span style="position:fixed;color:#1d4ed8;background:url(//x.example)">Hi</span>',
      '<span style="color:#1d4ed8">Hi</span>',
    ],
    ['<span style="color:var(--x)">Hi</span>', "<span>Hi</span>"],
    ["<svg><script>steal()</script></svg>Hi", "Hi"],
  ])("takes what could be harmful out of %s", (html, safe) => {
    expect(sanitizeRichText(html)).toBe(safe);
  });

  it("keeps colors in the way that the editor writes them", () => {
    expect(
      sanitizeRichText(
        '<p><span style="color: rgb(185, 28, 28);">Hardship fund</span></p>',
      ),
    ).toBe('<p><span style="color:rgb(185, 28, 28)">Hardship fund</span></p>');
  });

  it("keeps signs that aren't tags as text", () => {
    expect(sanitizeRichText("<p>Fees &lt; 5 &amp; falling</p>")).toBe(
      "<p>Fees &lt; 5 &amp; falling</p>",
    );
  });

  it.each([undefined, null, 5, ["<p>Hi</p>"], "", "  ", "<p></p><p> </p>"])(
    "is empty for %j, which has no words",
    (value) => {
      expect(sanitizeRichText(value)).toBe("");
    },
  );

  it("is empty for a paragraph with nothing but a hard space", () => {
    expect(sanitizeRichText("<p>&nbsp;</p>")).toBe("");
  });
});
