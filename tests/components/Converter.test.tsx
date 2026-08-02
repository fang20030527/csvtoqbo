import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Converter } from "@/app/components/Converter";
import { downloadQbo } from "@/lib/converter/download";

vi.mock("@/lib/converter/download", () => ({
  downloadQbo: vi.fn(),
  qboFilename: vi.fn(() => "bank-export.qbo"),
}));

const validCsv = `Date,Description,Amount
01/02/2026,Coffee,-4.50
01/03/2026,Client payment,1250.00`;

function csvFile(content = validCsv, name = "bank-export.csv") {
  return new File([content], name, { type: "text/csv" });
}

describe("Converter", () => {
  beforeEach(() => {
    vi.mocked(downloadQbo).mockClear();
  });

  it("maps a CSV, previews transactions, and downloads QBO", async () => {
    const user = userEvent.setup();
    render(<Converter />);

    await user.upload(screen.getByLabelText("Choose CSV file"), csvFile());

    expect(await screen.findByText("2 ready to convert")).toBeInTheDocument();
    expect(screen.getByLabelText("Date column")).toHaveValue("Date");
    expect(screen.getByLabelText("Description column")).toHaveValue(
      "Description",
    );
    expect(screen.getByLabelText("Amount column")).toHaveValue("Amount");
    expect(screen.getByText("Coffee")).toBeInTheDocument();
    expect(screen.getByText("Client payment")).toBeInTheDocument();

    await user.type(
      screen.getByLabelText("Account identifier"),
      "checking-4421",
    );
    await user.click(screen.getByRole("button", { name: "Download QBO" }));

    expect(downloadQbo).toHaveBeenCalledTimes(1);
    expect(vi.mocked(downloadQbo).mock.calls[0]?.[0]).toContain(
      "<BANKMSGSRSV1>",
    );
    expect(vi.mocked(downloadQbo).mock.calls[0]?.[1]).toBe(
      "bank-export.qbo",
    );
  });

  it("rejects a file larger than 10 MB", async () => {
    const user = userEvent.setup();
    render(<Converter />);
    const oversized = new File(
      [new Uint8Array(10 * 1024 * 1024 + 1)],
      "huge.csv",
      { type: "text/csv" },
    );

    await user.upload(screen.getByLabelText("Choose CSV file"), oversized);

    expect(
      await screen.findByText("Choose a CSV file smaller than 10 MB."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Choose CSV file")).toBeInTheDocument();
  });

  it("requires confirmation before excluding invalid rows", async () => {
    const user = userEvent.setup();
    render(<Converter />);
    await user.upload(
      screen.getByLabelText("Choose CSV file"),
      csvFile(
        "Date,Description,Amount\n01/02/2026,Coffee,-4.50\n,Missing date,10",
      ),
    );

    expect(await screen.findByText("1 ready to convert")).toBeInTheDocument();
    expect(screen.getByText("1 row needs attention")).toBeInTheDocument();
    await user.type(
      screen.getByLabelText("Account identifier"),
      "checking-4421",
    );

    const download = screen.getByRole("button", { name: "Download QBO" });
    expect(download).toBeDisabled();

    await user.click(
      screen.getByLabelText("Exclude 1 invalid row from this QBO file"),
    );
    expect(download).toBeEnabled();
  });

  it("supports credit-card mode, manual mapping, drag-and-drop, and reset", async () => {
    const user = userEvent.setup();
    render(<Converter />);
    const file = csvFile(
      "When,Who,Metric X\n2026-01-02,Coffee,-4.50",
      "card.csv",
    );

    fireEvent.drop(screen.getByTestId("csv-dropzone"), {
      dataTransfer: { files: [file] },
    });

    expect(await screen.findByText("1 ready to convert")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Description column"), "Who");
    await user.selectOptions(screen.getByLabelText("Amount column"), "Metric X");
    await user.selectOptions(
      screen.getByLabelText("Account type"),
      "credit-card",
    );

    expect(screen.queryByLabelText("Bank account type")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start over" }));

    await waitFor(() => {
      expect(screen.getByText("Drop your CSV here")).toBeInTheDocument();
    });
    expect(screen.queryByText("1 ready to convert")).not.toBeInTheDocument();
  });
});
