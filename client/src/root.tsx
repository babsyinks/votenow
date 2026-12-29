import "features/election-manager-dashboard/election-manager-dashboard.css";
import { getPrivatePageMeta } from "util/pageMeta";

import { initialState, store } from "app/rootReducer";
import FullScreenLoader from "components/loaders/FullScreenLoader";
import { Toaster } from "features/election-manager-dashboard/components/ui/Sonner";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { Links, Meta, Outlet, Scripts } from "react-router-dom";

import "./assets/global.css";

/** For every page without its own `meta`, which replaces all of this. */
export const meta = getPrivatePageMeta;

const GOOGLE_FONTS = "https://fonts.googleapis.com/css2";
const stylesheets = [
  `${GOOGLE_FONTS}?family=Caveat&family=Old+Standard+TT&family=Roboto:wght@500;700&family=Akaya+Telivigala&family=Cormorant+Garamond:ital,wght@1,400;1,700&family=Merienda:wght@700&display=swap`,
  `${GOOGLE_FONTS}?family=Patrick+Hand&display=swap`,
  `${GOOGLE_FONTS}?family=Berkshire+Swash&display=swap`,
  `${GOOGLE_FONTS}?family=Courgette&display=swap`,
  "https://use.typekit.net/zqk8jbl.css",
];

/** The HTML document around every page. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <Meta />
        <link rel="icon" href="/images/vote.png" />
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        {stylesheets.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        <Links />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Shown while the code of a page that isn't built as HTML loads. */
export function HydrateFallback() {
  return (
    <>
      <noscript>You need to enable JavaScript to run this app.</noscript>
      <FullScreenLoader />
    </>
  );
}

export default function Root() {
  return (
    <Provider store={store} serverState={initialState}>
      <div className="app">
        <Outlet />
        <Toaster theme="light" />
      </div>
    </Provider>
  );
}
