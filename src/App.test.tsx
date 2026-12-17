import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import App from "./App";

vi.mock("@/services/database", () => ({
  login: vi.fn(),
  logout: vi.fn(),
  getUsers: vi.fn(),
  getFinancialData: vi.fn(),
  getMediaFiles: vi.fn(),
}));

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() }));
});

afterEach(() => {
  cleanup();
  window.history.pushState({}, "", "/");
});

describe("App routing", () => {
  it("sends an unknown path to the app instead of a 404 page", () => {
    window.history.pushState({}, "", "/some/unknown/path");
    render(<App />);
    expect(screen.queryByText(/page not found/i)).toBeNull();
    expect(window.location.pathname).toBe("/");
  });
});
