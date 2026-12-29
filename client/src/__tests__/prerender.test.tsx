// @vitest-environment node
import { initialState, store } from "app/rootReducer";
import Help from "pages/Help";
import HomePage from "pages/HomePage";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";

/** Renders a page as the build does, where there is no browser. */
const renderPage = (page: ReactElement) =>
  renderToString(
    <Provider store={store} serverState={initialState}>
      <MemoryRouter>{page}</MemoryRouter>
    </Provider>,
  );

describe("public pages without a browser", () => {
  it.each([
    ["home page", <HomePage key="home" />, "Who We Serve"],
    ["help page", <Help key="help" />, "Chat Help Desk 1"],
  ])("renders the %s with all its content visible", (_, page, text) => {
    expect(typeof window).toBe("undefined");

    const html = renderPage(page);

    expect(html).toContain(text);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).not.toContain("opacity:0");
  });
});
