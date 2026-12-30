import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { STYLES } from "@/barriers";
import DesignerApp from "./DesignerApp";
import { answerBy } from "./enquiry";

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
    await look("Framed aluminium");
    await userEvent.click(screen.getByRole("radio", { name: /ascot/i }));
    await step(/finish/i);
    await userEvent.click(screen.getByRole("radio", { name: /karaka/i }));
    await step(/send/i);
    await userEvent.selectOptions(screen.getByLabelText(/drop to the ground/i), "1 m to 3 m");
    await fillAndSend();
    await waitFor(() => expect(screen.getByTestId("where")).toHaveTextContent("/thank-you"));
    expect(mockFetch.mock.calls[0][0]).toBe("/api/submit-contact-form");
    expect(sent()).toMatchObject({ name: "Daniel Reeves", kind: "balustrade", source: "online-designer", captchaToken: "test-token" });
    expect(sent().fields).toMatchObject({ designFor: "Balustrade", designColour: "Karaka", designOffGround: "1 m to 3 m", totalLinealMetres: "7.25", designSizes: "Typed by the customer" });
    expect(sent().fields.designStyle).toMatch(/^Ascot/);
    expect(decodeURIComponent(sent().fields.designLink)).toContain("sides=4250o-3000o");
    expect(sent().design).toMatchObject({ format: 1, kind: "barrier", design: { style: "ascot", colour: "Karaka", sides: [{ lengthMm: 4250 }, { lengthMm: 3000 }] } });
  });

  it("doesn't promise an answer in a day while the office is closed for the holidays", () => {
    expect(answerBy("2026-12-28")).toBe("once we’re back from the holidays on Monday, 11 January 2027");
    expect(answerBy("2026-12-22")).toBe("usually within one business day");
    expect(answerBy("2027-01-11")).toBe("usually within one business day");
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

  const link = (design: string) => `?design=${encodeURIComponent(design)}`;

  it("warns on the size and send steps when a pool fence doesn't join up", async () => {
    open(link("for=pool&sides=9000om-5500o-9000o-5000o&style=delta&high=1200&fix=top&on=concrete"));
    expect(screen.getByText(/gap of 500 mm/i)).toBeInTheDocument();
    await step(/send/i);
    expect(screen.getByText(/gap of 500 mm/i)).toBeInTheDocument();
  });

  it("opens a design from a link, stairs and all, and takes it out of the address", () => {
    open(link("for=balustrade&sides=4200o-3600o&style=siena&high=1000&fix=top&on=timber&stairs2=7x180x280xoutx2x1200"));
    expect(screen.getByRole("textbox", { name: "Side B length in metres" })).toHaveValue("3.6");
    expect(screen.getByRole("radio", { name: "Both sides" })).toBeChecked();
    expect(screen.getByTestId("where")).toHaveTextContent("/designer");
  });

  /** The words on every card in a group of choices. */
  const cards = (group: string) => within(screen.getByRole("radiogroup", { name: group })).getAllByRole("radio").map((r) => r.closest("label")!.textContent);
  const look = (name: string) => userEvent.click(within(screen.getByRole("radiogroup", { name: "Look" })).getByRole("radio", { name: new RegExp(`^${name}`) }));
  const starts = (names: string[]) => names.map((n) => expect.stringMatching(new RegExp(`^${n}`)));
  it("has only Unex for balustrades, a kind at a time", async () => {
    open("?step=2");
    const kinds: [string, string[]][] = [
      ["Framed glass", ["Siena", "Spectra", "Avon"]],
      ["Frameless glass", ["Panorama", "Arena Points"]],
      ["Framed aluminium", ["Ascot", "Windsor", "Keston", "Safa-Slat"]],
      ["Postless aluminium", ["Finline", "Topline"]],
    ];
    expect(cards("Look")).toEqual(starts(kinds.map(([name]) => name)));
    for (const [name, wanted] of kinds) {
      await look(name);
      expect(cards(name)).toEqual(starts(wanted));
      expect(screen.getByRole("radio", { name: new RegExp(`^${wanted[0]}`) })).toBeChecked();
    }
  });
  it("has Unex, Boundaryline and glass for a pool fence, by what they look like, and goes back to what was picked", async () => {
    open("?for=pool");
    await step(/style/i);
    expect(cards("Framed glass")).toEqual(starts(["Siena", "Spectra", "Avon"]));
    await look("Bars, flat top");
    expect(cards("Bars, flat top")).toEqual(starts(["Ascot", "DuraPanel Delta", "DuraPanel Delta 35"]));
    await userEvent.click(screen.getByRole("radio", { name: /^DuraPanel Delta 35/ }));
    expect(screen.getByText("Boundaryline")).toBeInTheDocument();
    await look("Frameless glass");
    expect(screen.queryByText("Made by")).not.toBeInTheDocument();
    await look("Bars, flat top");
    expect(screen.getByRole("radio", { name: /^DuraPanel Delta 35/ })).toBeChecked();
  });
  it.each(["pool", "boundary"])("doesn't offer Urban Group for a %s fence", async (job) => {
    open(`?for=${job}`);
    await step(/style/i);
    const urban = STYLES.filter((s) => s.supplier === "urban").map((s) => s.name);
    for (const card of within(screen.getByRole("radiogroup", { name: "Look" })).getAllByRole("radio")) {
      await userEvent.click(card);
      expect(screen.queryByText("Urban Group")).not.toBeInTheDocument();
      for (const name of screen.getAllByRole("radio").map((r) => r.closest("label")!.querySelector(".font-bold")?.textContent)) expect(urban).not.toContain(name);
    }
  });
  it("still opens an Urban Group fence that was sent in before, on every side it was on", async () => {
    const { unmount } = open(link("for=boundary&sides=12000o&style=ug-fresno&high=1800&fix=top&on=lawn"));
    await step(/style/i);
    expect(screen.getByRole("radio", { name: /^Fresno/ })).toBeChecked();
    unmount();
    open(link("for=pool&sides=5000o-3000o&style=siena&styles=siena~ug-premier&high=1200&fix=top&on=timber"));
    await step(/style/i);
    expect(within(screen.getByRole("list", { name: "The style on each side" })).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["A Siena", "B Premier"]);
  });
  it("puts a different style on each side of a pool fence, and sends which is where", async () => {
    open("?for=pool");
    await step(/style/i);
    const side = (name: RegExp) => userEvent.click(within(screen.getByRole("radiogroup", { name: "Which side?" })).getByRole("radio", { name }));
    expect(cards("Which side?")).toEqual(["All sides", "A 5 m", "B 8 m", "C 5 m"]);
    await side(/^B/);
    await look("Bars, flat top");
    await userEvent.click(screen.getByRole("radio", { name: /^DuraPanel Delta(?! 35)/ }));
    await side(/^C/);
    // Side C still has what it had.
    expect(screen.getByRole("radio", { name: /^Siena/ })).toBeChecked();
    await look("Frameless glass");
    expect(within(screen.getByRole("list", { name: "The style on each side" })).getAllByRole("listitem").map((x) => x.textContent)).toEqual(["A Siena", "B DuraPanel Delta", "C Frameless pool glass"]);
    await step(/send/i);
    await fillAndSend();
    await waitFor(() => expect(mockFetch).toHaveBeenCalled());
    expect(sent().fields.designStyle).toBe("Siena on side A, DuraPanel Delta on side B, Frameless pool glass on side C");
    expect(sent().design).toMatchObject({ format: 2, design: { style: "siena", sides: [{}, { style: "delta" }, { style: "pool-glass" }] } });
    expect(decodeURIComponent(sent().fields.designLink)).toContain("styles=siena~delta~pool-glass");
  });
  it("puts one style back on every side, and never asks which side for a balustrade", async () => {
    const { unmount } = open(link("for=pool&sides=5000o-3000o&style=siena&styles=siena~ascot&high=1200&fix=top&on=timber"));
    await step(/style/i);
    // It opens on the first side when they differ, and nothing is ticked for the lot.
    expect(screen.getByRole("radio", { name: /^A 5 m/ })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "All sides" }));
    expect(screen.queryByRole("radio", { name: /^Siena/ })).not.toBeInTheDocument();
    for (const card of within(screen.getByRole("radiogroup", { name: "Look" })).getAllByRole("radio")) expect(card).not.toBeChecked();
    await look("Framed glass");
    await userEvent.click(screen.getByRole("radio", { name: /^Spectra/ }));
    expect(screen.queryByRole("list", { name: "The style on each side" })).not.toBeInTheDocument();
    unmount();
    window.localStorage.clear();
    open("?step=2");
    expect(screen.queryByRole("radiogroup", { name: "Which side?" })).not.toBeInTheDocument();
  });
  it("still opens a mini post balustrade that was sent in before, but doesn't offer one", async () => {
    const mini = "for=balustrade&sides=4200o-3600o&style=mini-post&high=1000&fix=top&on=timber";
    const { unmount } = open(link(mini));
    await step(/style/i);
    expect(screen.getByRole("radio", { name: /mini post/i })).toBeChecked();
    unmount();
    window.localStorage.setItem("bcl-designer", mini);
    open("?step=2");
    await look("Frameless glass");
    expect(screen.queryByRole("radio", { name: /mini post/i })).not.toBeInTheDocument();
  });

  it("opens the kind of job the page it came from is about, and sends a boundary fence as fencing", async () => {
    open("?for=boundary");
    expect(screen.getByRole("radio", { name: /boundary fence/i })).toBeChecked();
    await step(/send/i);
    await fillAndSend();
    await waitFor(() => expect(mockFetch).toHaveBeenCalled());
    expect(sent()).toMatchObject({ kind: "fencing", fields: { designFor: "Boundary fence" } });
  });
});
