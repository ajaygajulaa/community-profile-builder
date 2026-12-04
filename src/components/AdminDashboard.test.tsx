import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import AdminDashboard from "./AdminDashboard";
import Home from "./Home";
import * as database from "@/services/database";
import { GANESH_FUND, MARRIAGE_FUND } from "@/lib/fundAmounts";

vi.mock("@/services/database", () => ({
  getUsers: vi.fn().mockResolvedValue([]),
  getMediaFiles: vi.fn().mockResolvedValue([]),
  deleteUser: vi.fn(),
  uploadMediaFile: vi.fn(),
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

const admin = { id: "admin-1", name: "Ravi", email: "ravi@example.com", role: "admin" as const, join_date: "2024-01-01" };

function fundCard(title: string) {
  return screen.getByText(title).closest(".grid > div") as HTMLElement;
}

afterEach(() => cleanup());

describe("static fund amounts", () => {
  it("shows the static Ganesh and Marriage amounts on the admin summary cards", async () => {
    render(<AdminDashboard currentUser={admin} onLogout={vi.fn()} />);
    await waitFor(() => expect(database.getUsers).toHaveBeenCalled());

    expect(within(fundCard("Ganesh Fund")).getByText(`₹${GANESH_FUND.currentAmount.toLocaleString()}`)).toBeTruthy();
    expect(within(fundCard("Marriage Fund")).getByText(`₹${MARRIAGE_FUND.totalFund.toLocaleString()}`)).toBeTruthy();
  });

  it("does not read or write financial data, so no 404 can come from the fund amounts", async () => {
    expect("getFinancialData" in database).toBe(false);
    expect("updateFinancialData" in database).toBe(false);
    render(<AdminDashboard currentUser={admin} onLogout={vi.fn()} />);
    await waitFor(() => expect(database.getUsers).toHaveBeenCalled());
    expect(screen.queryByRole("spinbutton")).toBeNull();
    expect(screen.queryByRole("button", { name: /Update Ganesh|Update Marriage/ })).toBeNull();
  });

  it("shows the same amounts on the member Home screen as on the admin dashboard", async () => {
    const member = { ...admin, role: "member" as const, age: 20 };
    render(<Home currentUser={member} onLogout={vi.fn()} onProfileClick={vi.fn()} />);
    expect(await screen.findByText(`₹${GANESH_FUND.currentAmount.toLocaleString()}`)).toBeTruthy();
    expect(screen.queryByText(`₹${MARRIAGE_FUND.totalFund.toLocaleString()}`)).toBeNull(); // other tab not rendered
  });
});
