import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router-dom";

// Navigate at once, as React Router 6 did; version 7 defers it by default
hydrateRoot(document, <HydratedRouter useTransitions={false} />);
