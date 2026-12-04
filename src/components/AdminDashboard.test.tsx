import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminDashboard from "./AdminDashboard";
import { getFinancialData, getUsers, updateFinancialData } from "@/services/database";

vi.mock("@/services/database", () => ({
  getUsers: vi.fn(),
  getFinancialData: vi.fn(),
  updateFinancialData: vi.fn(),
  deleteUser: vi.fn(),
  uploadMediaFile: vi.fn(),
}));
const { toast } = vi.hoisted(() => ({ toast: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));

const admin = { id: "admin-1", name: "Ravi", email: "ravi@example.com", role: "admin" as const, join_date: "2024-01-01" };

function mockFinancialData(rows: Array<Record<string, unknown>>) {
  vi.mocked(getUsers).mockResolvedValue([]);
  vi.mocked(getFinancialData).mockResolvedValue(rows as never);
}

function fundCard(title: string) {
  const heading = screen.getByText(title);
  return heading.closest(".grid > div") as HTMLElement;
}

function renderDashboard() {
  return render(<AdminDashboard currentUser={admin} onLogout={vi.fn()} />);
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

describe("AdminDashboard fund summary cards", () => {
  it("shows the saved Ganesh and Marriage amounts on load before any typing", async () => {
    mockFinancialData([
      { id: "1", type: "ganesh_chanda", current_amount: 25500 },
      { id: "2", type: "marriage_gold", total_fund: 1000 },
    ]);
    renderDashboard();

    expect(await within(fundCard("Ganesh Fund")).findByText("₹25,500")).toBeTruthy();
    expect(within(fundCard("Marriage Fund")).getByText("₹1,000")).toBeTruthy();
  });

  it("keeps the Ganesh card at the saved amount while the input is typed but not saved", async () => {
    mockFinancialData([
      { id: "1", type: "ganesh_chanda", current_amount: 25500 },
      { id: "2", type: "marriage_gold", total_fund: 1000 },
    ]);
    renderDashboard();
    await within(fundCard("Ganesh Fund")).findByText("₹25,500");

    const user = userEvent.setup();
    const input = screen.getByLabelText("Current Amount (₹)") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "99999");

    expect(within(fundCard("Ganesh Fund")).getByText("₹25,500")).toBeTruthy();
  });

  it("shows the saved Ganesh amount on the card after Update Ganesh Chanda Amount succeeds", async () => {
    mockFinancialData([
      { id: "1", type: "ganesh_chanda", current_amount: 25500 },
      { id: "2", type: "marriage_gold", total_fund: 1000 },
    ]);
    vi.mocked(updateFinancialData).mockResolvedValue(undefined);
    renderDashboard();
    await within(fundCard("Ganesh Fund")).findByText("₹25,500");

    const user = userEvent.setup();
    const input = screen.getByLabelText("Current Amount (₹)") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "99999");
    await user.click(screen.getByRole("button", { name: "Update Ganesh Chanda Amount" }));

    await waitFor(() => expect(within(fundCard("Ganesh Fund")).getByText("₹99,999")).toBeTruthy());
    expect(updateFinancialData).toHaveBeenCalledWith("ganesh_chanda", { current_amount: 99999 });
  });

  it("shows the saved Marriage amount on the card after Update Marriage Gold Fund succeeds", async () => {
    mockFinancialData([
      { id: "1", type: "ganesh_chanda", current_amount: 25500 },
      { id: "2", type: "marriage_gold", total_fund: 1000 },
    ]);
    vi.mocked(updateFinancialData).mockResolvedValue(undefined);
    renderDashboard();
    await within(fundCard("Marriage Fund")).findByText("₹1,000");

    const user = userEvent.setup();
    const input = screen.getByLabelText("Total Fund (₹)") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "45000");
    await user.click(screen.getByRole("button", { name: "Update Marriage Gold Fund" }));

    await waitFor(() => expect(within(fundCard("Marriage Fund")).getByText("₹45,000")).toBeTruthy());
    expect(updateFinancialData).toHaveBeenCalledWith("marriage_gold", { total_fund: 45000 });
  });

  it("keeps the previous saved amount and shows an error toast when the save fails", async () => {
    mockFinancialData([
      { id: "1", type: "ganesh_chanda", current_amount: 25500 },
      { id: "2", type: "marriage_gold", total_fund: 1000 },
    ]);
    vi.mocked(updateFinancialData).mockRejectedValue(new Error("network down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderDashboard();
    await within(fundCard("Ganesh Fund")).findByText("₹25,500");

    const user = userEvent.setup();
    const input = screen.getByLabelText("Current Amount (₹)") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "99999");
    await user.click(screen.getByRole("button", { name: "Update Ganesh Chanda Amount" }));

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Error", variant: "destructive" })),
    );
    expect(within(fundCard("Ganesh Fund")).getByText("₹25,500")).toBeTruthy();
  });

  it("shows ₹0 on the card when the financial_data row is missing, matching the Home fallback", async () => {
    mockFinancialData([]);
    renderDashboard();

    await waitFor(() => expect(getFinancialData).toHaveBeenCalled());
    expect(within(fundCard("Ganesh Fund")).getByText("₹0")).toBeTruthy();
    expect(within(fundCard("Marriage Fund")).getByText("₹0")).toBeTruthy();
  });
});
