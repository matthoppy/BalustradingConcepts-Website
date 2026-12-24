import { beforeEach, describe, expect, it, vi, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import HandrailDesigner from "./HandrailDesigner";

// The security check always passes here; it needs Cloudflare to run for real.
vi.mock("@marsidev/react-turnstile", async () => {
  const { useEffect } = await import("react");
  return {
    Turnstile: ({ onSuccess }: { onSuccess: (token: string) => void }) => {
      useEffect(() => onSuccess("token"), [onSuccess]);
      return null;
    },
  };
});

const open = (path = "/handrails") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/handrails" element={<HandrailDesigner />} />
        <Route path="/thank-you" element={<p>Thanks</p>} />
      </Routes>
    </MemoryRouter>,
  );
const next = () => fireEvent.click(screen.getByRole("button", { name: "Next" }));
const heading = () => screen.getByRole("heading", { level: 2 }).textContent;
const type = (label: RegExp, value: string) => {
  const input = screen.getByLabelText(label);
  fireEvent.change(input, { target: { value } });
  fireEvent.blur(input);
};
const onWall = () => fireEvent.click(screen.getByRole("button", { name: /A wall beside it/ }));
const onPosts = () => fireEvent.click(screen.getByRole("button", { name: /^Posts/ }));
/** Picks up a design that already has wall or posts chosen. */
const started = (path: string) => {
  localStorage.setItem("handrail-design-1", JSON.stringify({ fixing: true }));
  return open(path);
};
const measure = () => {
  type(/How many steps/, "13");
  type(/Height of one step/, "175");
  type(/Depth of one step/, "280");
};

describe("the handrail designer", () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });
  afterEach(() => vi.unstubAllGlobals());

  it("asks one question at a time and will not price a stair that has not been measured", () => {
    open();
    expect(heading()).toBe("Where is it going?");
    expect(screen.getAllByText("A typical stair").length).toBeGreaterThan(0);
    next();
    expect(heading()).toBe("Where is it going?");
    expect(screen.getByText("Pick a wall or posts to carry on.")).toBeInTheDocument();
    onWall();
    next();
    expect(heading()).toBe("Measure your stairs");
    next();
    expect(heading()).toBe("Measure your stairs");
    expect(screen.getAllByText("Fill this in to carry on.")).toHaveLength(3);
    measure();
    next();
    expect(heading()).toBe("Choose the style");
  });

  it("gives each step its own button, so the press that opens a step cannot also submit it", () => {
    open();
    onWall();
    const first = screen.getByRole("button", { name: "Next" });
    next();
    const second = screen.getByRole("button", { name: "Next" });
    expect(second).not.toBe(first);
    measure();
    next();
    next();
    const fourth = screen.getByRole("button", { name: "Next" });
    next();
    expect(screen.getByRole("button", { name: "Order this handrail" })).not.toBe(fourth);
  });

  it("does not let a link skip a question", () => {
    const { unmount } = open("/handrails?step=5");
    expect(heading()).toBe("Where is it going?");
    unmount();
    started("/handrails?step=5");
    expect(heading()).toBe("Measure your stairs");
  });

  it("spots centimetres and offers the millimetres", () => {
    started("/handrails?step=2");
    type(/Height of one step/, "17.5");
    fireEvent.click(screen.getByRole("button", { name: "Use 175 mm" }));
    expect(screen.getByLabelText(/Height of one step/)).toHaveValue("175");
  });

  it("keeps the design for a customer who leaves and comes back", () => {
    const { unmount } = started("/handrails?step=2");
    measure();
    unmount();
    open("/handrails?step=3");
    expect(heading()).toBe("Choose the style");
    fireEvent.click(screen.getByRole("button", { name: /Stainless, slim/ }));
    fireEvent.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: /Measure/ }));
    expect(screen.getByLabelText(/How many steps/)).toHaveValue("13");
  });

  it("sends the order with the customer's own measurements and price", async () => {
    const fetched = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetched);
    open();
    onWall();
    next();
    measure();
    next();
    fireEvent.click(screen.getByRole("button", { name: /Stainless, slim/ }));
    next();
    next();
    expect(heading()).toBe("Check and order");
    expect(screen.getByText("13 steps, each 175 mm high and 280 mm deep")).toBeInTheDocument();
    for (const [label, value] of [["Name", "Test Person"], ["Phone", "021 000 000"], ["Email", "test@example.com"], ["Delivery address", "1 Test Street"]]) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(screen.getByRole("button", { name: "Order this handrail" }));
    await waitFor(() => expect(screen.getByText("Thanks")).toBeInTheDocument());
    const sent = JSON.parse(fetched.mock.calls[0][1].body);
    expect(sent).toMatchObject({ kind: "handrail", captchaToken: "token", name: "Test Person" });
    expect(sent.fields).toMatchObject({ handrailMeasured: "13 steps, 175 mm rise, 280 mm going", handrailRail: "38 mm stainless rail, satin", siteAddress: "1 Test Street" });
    expect(sent.fields.handrailPrice).toMatch(/^\$426 incl\. GST/);
    expect(localStorage.length).toBe(0);
  });

  it("asks about a barrier before posts are ordered for stairs that climb over a metre", () => {
    open();
    onPosts();
    next();
    measure();
    next();
    next();
    next();
    expect(heading()).toBe("Check and order");
    const tick = screen.getByRole("checkbox", { name: /under 1 m, or there is already a barrier/ });
    expect(tick).toBeRequired();
    fireEvent.click(screen.getByRole("button", { name: /Fit it for me/ }));
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});
