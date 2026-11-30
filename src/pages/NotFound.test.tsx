import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import App from "@/App";
vi.mock("@/components/ui/sonner", () => ({ Toaster: () => null }));
afterEach(() => { cleanup(); window.history.replaceState({}, "", "/"); });
it("returns an unknown route to the demo sign-in without a 404", async () => {
  window.history.replaceState({}, "", "/unknown/nested?from=old-link");
  render(<App />);
  await waitFor(() => expect(window.location.pathname).toBe("/"));
  expect(screen.getByRole("button", { name: "Sign In" })).toBeTruthy();
  expect(screen.queryByText(/404|page not found/i)).toBeNull();
});
