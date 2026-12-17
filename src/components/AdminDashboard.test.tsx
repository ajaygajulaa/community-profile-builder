import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminDashboard from "./AdminDashboard";
import Home from "./Home";
import * as database from "@/services/database";
import { GANESH_FUND, MARRIAGE_FUND } from "@/lib/fundAmounts";

vi.mock("@/services/database", () => ({
  getUsers: vi.fn().mockResolvedValue([]),
  getMediaFiles: vi.fn().mockResolvedValue([]),
  deleteUser: vi.fn(),
  uploadMediaFile: vi.fn(),
  getContributions: vi.fn().mockResolvedValue({ contributions: [], perPerson: [], totals: { ganesh_chanda: 0, marriage_gold: 0 } }),
  addContribution: vi.fn(),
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

describe("contributions", () => {
  const member = { id: "m1", name: "Asha", email: "asha@example.com", role: "member" as const, join_date: "2024-01-01" };

  it("shows each person's amount and the total per fund", async () => {
    vi.mocked(database.getUsers).mockResolvedValue([member]);
    vi.mocked(database.getContributions).mockResolvedValue({
      contributions: [],
      perPerson: [{ user_id: "m1", user_name: "Asha", fund_type: "ganesh_chanda", amount: 500 }],
      totals: { ganesh_chanda: 500, marriage_gold: 0 },
    });
    render(<AdminDashboard currentUser={admin} onLogout={vi.fn()} />);
    const list = await screen.findByRole("list", { name: "Contributions by person" });
    expect(within(list).getByText("Asha • Ganesh Chanda")).toBeTruthy();
    expect(within(list).getByText("₹500")).toBeTruthy();
    expect(screen.getByTestId("total-ganesh_chanda").textContent).toBe("₹500");
    expect(screen.getByTestId("total-marriage_gold").textContent).toBe("₹0");
  });

  it("records a contribution for the chosen member and fund", async () => {
    vi.mocked(database.getUsers).mockResolvedValue([member]);
    vi.mocked(database.addContribution).mockResolvedValue({} as never);
    render(<AdminDashboard currentUser={admin} onLogout={vi.fn()} />);
    const user = userEvent.setup();
    await screen.findByRole("option", { name: "Asha" });
    await user.selectOptions(screen.getByLabelText("Member"), "m1");
    await user.selectOptions(screen.getByLabelText("Fund"), "marriage_gold");
    await user.type(screen.getByLabelText("Amount"), "250");
    await user.click(screen.getByRole("button", { name: "Add Contribution" }));
    await waitFor(() => expect(database.addContribution).toHaveBeenCalledWith("m1", "marriage_gold", 250));
  });

  it("rejects a contribution without a member", async () => {
    vi.mocked(database.getUsers).mockResolvedValue([member]);
    vi.mocked(database.addContribution).mockClear();
    render(<AdminDashboard currentUser={admin} onLogout={vi.fn()} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Amount"), "250");
    await user.click(screen.getByRole("button", { name: "Add Contribution" }));
    expect(database.addContribution).not.toHaveBeenCalled();
  });
});
