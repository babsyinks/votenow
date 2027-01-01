import loadFontAwesome from "util/loadFontAwesome";

import { persistor } from "app/rootReducer";
import FullScreenLoader from "components/loaders/FullScreenLoader";
import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react";

/**
 * Holds every page that isn't public. It waits for the state saved in the browser, so that pages
 * know if someone is signed in before they decide what to show.
 */
export default function SavedStateLayout() {
  useEffect(loadFontAwesome, []);

  return (
    <PersistGate loading={<FullScreenLoader />} persistor={persistor}>
      <Outlet />
    </PersistGate>
  );
}
