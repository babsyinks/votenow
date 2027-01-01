import keepViteStyles from "util/keepViteStyles";

import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router-dom";

hydrateRoot(
  document,
  // Navigate at once, as React Router 6 did; version 7 defers it by default
  <HydratedRouter useTransitions={false} />,
  import.meta.env.DEV ? { onRecoverableError: keepViteStyles() } : undefined,
);
