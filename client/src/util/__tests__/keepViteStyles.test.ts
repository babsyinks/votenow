import { vi } from "vitest";

import keepViteStyles from "../keepViteStyles";

const addStyle = (id: string) => {
  const style = document.createElement("style");
  style.dataset.viteDevId = id;
  document.head.append(style);
};

const getStyleIds = () =>
  [...document.head.querySelectorAll("style")].map(
    (style) => style.dataset.viteDevId,
  );

describe("keepViteStyles", () => {
  const reportError = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("reportError", reportError);
    document.head.replaceChildren();
    addStyle("first.css");
    addStyle("second.css");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    reportError.mockClear();
    document.head.replaceChildren();
  });

  test("puts the styles back in the same order after the head is emptied", () => {
    const onRecoverableError = keepViteStyles();
    document.head.replaceChildren();

    onRecoverableError(new Error("Hydration failed"));

    expect(getStyleIds()).toEqual(["first.css", "second.css"]);
  });

  test("leaves styles that are still on the page where they are", () => {
    const onRecoverableError = keepViteStyles();
    addStyle("later.css");

    onRecoverableError(new Error("Another error"));

    expect(getStyleIds()).toEqual(["first.css", "second.css", "later.css"]);
  });

  test("still reports the error", () => {
    const error = new Error("Hydration failed");

    keepViteStyles()(error);

    expect(reportError).toHaveBeenCalledWith(error);
  });
});
