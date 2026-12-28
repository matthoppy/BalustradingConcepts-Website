import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DesignerApp from "./DesignerApp";

vi.mock("@marsidev/react-turnstile", () => ({
  Turnstile: ({ onSuccess }: { onSuccess: (token: string) => void }) => (
    <button type="button" onClick={() => onSuccess("test-token")}>
      Security check
    </button>
  ),
}));
// There is no 3D in the test browser. The plan is real.
vi.mock("./Viewer3D", async () => {
  const { forwardRef } = await import("react");
  return { default: forwardRef(() => null) };
});

// The test browser has no ResizeObserver either.
vi.stubGlobal("ResizeObserver", class {
  observe() {}
  disconnect() {}
});

const mockFetch = vi.fn();
const Where = () => <p data-testid="where">{useLocation().pathname}</p>;
const open = (query = "") =>
  render(
    <MemoryRouter initialEntries={[`/designer${query}`]}>
      <Where />
      <Routes>
        <Route path="/designer" element={<DesignerApp />} />
        <Route path="*" element={null} />
      </Routes>
    </MemoryRouter>,
  );
const step = (name: RegExp) => userEvent.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name }));
const sent = () => JSON.parse(mockFetch.mock.calls[0][1].body);

async function fillAndSend() {
  await userEvent.type(screen.getByLabelText(/^name/i), "Daniel Reeves");
  await userEvent.type(screen.getByLabelText(/^phone/i), "021 123 4567");
  await userEvent.type(screen.getByLabelText(/^email/i), "daniel@example.com");
  await userEvent.click(screen.getByText("Security check"));
  await userEvent.click(screen.getByRole("button", { name: "Send my design" }));
}

describe("DesignerApp", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    mockFetch.mockReset().mockResolvedValue({ ok: true });
    global.fetch = mockFetch;
  });

  it("goes from typed sizes to a sent enquiry and the thank you page", async () => {
    open();
    expect(screen.getByText(/lengths below are examples/i)).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Side A length in metres" }), { target: { value: "4.25" } });
    expect(screen.queryByText(/lengths below are examples/i)).not.toBeInTheDocument();
    await step(/style/i);
    await userEvent.click(screen.getByRole("radio", { name: /ascot/i }));
    await step(/finish/i);
    await userEvent.click(screen.getByRole("radio", { name: /karaka/i }));
    await step(/send/i);
    await userEvent.selectOptions(screen.getByLabelText(/off the ground/i), "1 m to 3 m");
    await fillAndSend();
    await waitFor(() => expect(screen.getByTestId("where")).toHaveTextContent("/thank-you"));
    expect(mockFetch.mock.calls[0][0]).toBe("/api/submit-contact-form");
    expect(sent()).toMatchObject({ name: "Daniel Reeves", kind: "balustrade", source: "online-designer", captchaToken: "test-token" });
    expect(sent().fields).toMatchObject({ designFor: "Balustrade", designColour: "Karaka", designOffGround: "1 m to 3 m", totalLinealMetres: "7.25", designSizes: "Typed by the customer" });
    expect(sent().fields.designStyle).toMatch(/^Ascot/);
    expect(sent().fields.designLink).toContain("sides=4250o-3000o");
  });

  it("tells the office when the sizes are still the examples", async () => {
    open();
    await step(/send/i);
    expect(screen.getByText(/still our example sizes/i)).toBeInTheDocument();
    await fillAndSend();
    await waitFor(() => expect(mockFetch).toHaveBeenCalled());
    expect(sent().fields.designSizes).toMatch(/^Example sizes/);
  });

  it("stays put and says so when it doesn't send", async () => {
    mockFetch.mockResolvedValue({ ok: false });
    open();
    await step(/send/i);
    await fillAndSend();
    expect(await screen.findByRole("alert")).toHaveTextContent("09 828 8858");
    expect(screen.getByTestId("where")).toHaveTextContent("/designer");
  });

  it("warns on the size and send steps when a pool fence doesn't join up", async () => {
    open("?for=pool&sides=9000om-5500o-9000o-5000o&style=pool-delta");
    expect(screen.getByText(/gap of 500 mm/i)).toBeInTheDocument();
    await step(/send/i);
    expect(screen.getByText(/gap of 500 mm/i)).toBeInTheDocument();
  });

  it("opens a design from a link, stairs and all", () => {
    open("?for=balustrade&sides=4200o-3600o&style=panorama&stairs2=7x180x280xoutx2x1200");
    expect(screen.getByRole("textbox", { name: "Side B length in metres" })).toHaveValue("3.6");
    expect(screen.getByText("At the end of side B")).toBeInTheDocument();
    expect(screen.getByText("1200 mm")).toBeInTheDocument();
    expect(screen.getByText(/isn't drawn in this style/i)).toBeInTheDocument();
  });
});
