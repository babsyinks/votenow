import { act, render } from "@testing-library/react";
import type { JSX } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";

/**
 * Renders an element that links to a page whose code is still loading, as every page's is the first
 * time that it is opened. `openPage` lets it finish, which shows the heading "New page".
 */
export const renderWithSlowPage = (element: JSX.Element, path: string) => {
  let finishLoading!: () => void;
  const page = new Promise<{ Component: () => JSX.Element }>((resolve) => {
    finishLoading = () => resolve({ Component: () => <h1>New page</h1> });
  });
  const router = createMemoryRouter([
    { path: "/", element },
    { path, lazy: () => page },
  ]);
  render(<RouterProvider router={router} useTransitions={false} />);

  return { openPage: () => act(async () => finishLoading()) };
};
