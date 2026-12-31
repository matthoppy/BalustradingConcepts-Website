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
const straight = () => fireEvent.click(screen.getByRole("button", { name: /Straight stairs/ }));
const onWall = () => fireEvent.click(screen.getByRole("button", { name: /A wall beside it/ }));
const onPosts = () => fireEvent.click(screen.getByRole("button", { name: /^Posts/ }));
/** Picks up a design that already has wall or posts chosen. */
const started = (path: string) => {
  localStorage.setItem("handrail-design-2", JSON.stringify({ fixing: true }));
  return open(path);
};
const count = () => type(/How many steps/, "13");
const oneStep = () => {
  type(/Height of one step/, "175");
  type(/Depth of one step/, "280");
};
const details = () => {
  for (const [label, value] of [["Name", "Test Person"], ["Phone", "021 000 000"], ["Email", "test@example.com"]]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.change(screen.getByLabelText(/address/), { target: { value: "1 Test Street" } });
};
const order = () => fireEvent.click(screen.getByRole("button", { name: /^(Send my order|Book a site measure)$/ }));
const catchOrder = () => {
  const fetched = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", fetched);
  return { fetched, sent: () => JSON.parse(fetched.mock.calls[0][1].body) };
};

describe("the handrail designer", () => {
  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });
  afterEach(() => vi.unstubAllGlobals());

  it("gives a price from nothing but where it goes, what it fixes to and a step count", () => {
    open();
    expect(heading()).toBe("Where is it going?");
    expect(screen.getAllByText("A typical stair").length).toBeGreaterThan(0);
    next();
    expect(heading()).toBe("Where is it going?");
    expect(screen.getByText("Pick the one most like yours to carry on.")).toBeInTheDocument();
    expect(screen.getByText("Pick a wall or posts to carry on.")).toBeInTheDocument();
    straight();
    next();
    expect(heading()).toBe("Where is it going?");
    onWall();
    next();
    expect(heading()).toBe("Count your steps");
    next();
    expect(heading()).toBe("Count your steps");
    expect(screen.getAllByText("Fill this in to carry on.")).toHaveLength(1);
    count();
    expect(screen.getAllByText("Close to").length).toBeGreaterThan(0);
    next();
    expect(heading()).toBe("Choose the style");
    next();
    expect(heading()).toBe("Check and order");
  });

  it("gives each step its own button, so the press that opens a step cannot also submit it", () => {
    open();
    straight();
    onWall();
    const first = screen.getByRole("button", { name: "Next" });
    next();
    const second = screen.getByRole("button", { name: "Next" });
    expect(second).not.toBe(first);
    count();
    next();
    const third = screen.getByRole("button", { name: "Next" });
    next();
    expect(screen.getByRole("button", { name: "Send my order" })).not.toBe(third);
  });

  it("does not let a link skip a question", () => {
    const { unmount } = open("/handrails?step=4");
    expect(heading()).toBe("Where is it going?");
    unmount();
    started("/handrails?step=4");
    expect(heading()).toBe("Count your steps");
  });

  it("spots centimetres and offers the millimetres, and will not carry on with a size that cannot be right", () => {
    started("/handrails?step=2");
    count();
    type(/Height of one step/, "17.5");
    next();
    expect(heading()).toBe("Count your steps");
    fireEvent.click(screen.getByRole("button", { name: "Use 175 mm" }));
    expect(screen.getByLabelText(/Height of one step/)).toHaveValue("175");
    next();
    expect(heading()).toBe("Choose the style");
  });

  it("still takes a length along the slope", () => {
    started("/handrails?step=2");
    fireEvent.click(screen.getByRole("button", { name: /measure along the slope/ }));
    type(/Length along the steps/, "4292");
    type(/Angle of the stairs/, "32");
    next();
    next();
    expect(heading()).toBe("Check and order");
    expect(screen.queryByText("Measure one step")).toBeNull();
    expect(screen.getByText("4.29 m along the steps, at 32°")).toBeInTheDocument();
  });

  it("keeps the design for a customer who leaves and comes back", () => {
    const { unmount } = started("/handrails?step=2");
    count();
    unmount();
    open("/handrails?step=3");
    expect(heading()).toBe("Choose the style");
    fireEvent.click(screen.getByRole("button", { name: /Stainless, slim/ }));
    fireEvent.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: /Size/ }));
    expect(screen.getByLabelText(/How many steps/)).toHaveValue("13");
  });

  it("asks for the step size with an order, and sends the customer's own measurements and price", async () => {
    const { fetched, sent } = catchOrder();
    open();
    straight();
    onWall();
    next();
    count();
    next();
    fireEvent.click(screen.getByRole("button", { name: /Stainless, slim/ }));
    next();
    details();
    expect(screen.getByText("Measure one step")).toBeInTheDocument();
    type(/Height of one step/, "17.5");
    order();
    expect(fetched).not.toHaveBeenCalled();
    oneStep();
    expect(screen.getByText("13 steps, each 175 mm high and 280 mm deep")).toBeInTheDocument();
    order();
    await waitFor(() => expect(screen.getByText("Thanks")).toBeInTheDocument());
    expect(sent()).toMatchObject({ kind: "handrail", captchaToken: "token", name: "Test Person" });
    expect(sent().fields).toMatchObject({ handrailMeasured: "13 steps, 175 mm rise, 280 mm going", handrailRail: "38 mm stainless rail, satin", siteAddress: "1 Test Street", handrailChecks: "None" });
    expect(sent().fields.handrailPrice).toMatch(/^\$322 incl\. GST/);
    expect(localStorage.length).toBe(0);
  });

  it("takes an order with nothing measured, and has the office ask before it is cut", async () => {
    const { sent } = catchOrder();
    started("/handrails?step=2");
    count();
    next();
    next();
    details();
    order();
    await waitFor(() => expect(screen.getByText("Thanks")).toBeInTheDocument());
    expect(sent().fields.handrailChecks).toMatch(/Step size NOT measured: a usual 175 mm rise and 280 mm going was used\. Get it from the customer before cutting\./);
    expect(sent().message).toMatch(/SUPPLY ONLY[\s\S]*Step size NOT measured/);
  });

  it("books a site measure from a step count alone, and tells the office what was not measured", async () => {
    const { sent } = catchOrder();
    started("/handrails?step=2");
    count();
    next();
    next();
    fireEvent.click(screen.getByRole("button", { name: /Fit it for me/ }));
    expect(screen.queryByText("Measure one step")).toBeNull();
    details();
    order();
    await waitFor(() => expect(screen.getByText("Thanks")).toBeInTheDocument());
    expect(sent().fields.handrailChecks).toMatch(/Step size NOT measured/);
    expect(sent().message).toMatch(/Step size NOT measured/);
  });

  /** Stairs with a landing and a corner, seven steps and six more, up to the style. */
  const landing = (home: RegExp) => {
    open();
    fireEvent.click(screen.getByRole("button", { name: /Landing, then a corner/ }));
    onWall();
    next();
    // Whether it is a home changes what they start with, so it is asked and never assumed.
    expect(heading()).toBe("Where is it going?");
    expect(screen.getByText(/Pick yes or no to carry on/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: home }));
    next();
    next();
    expect(screen.getAllByText("Fill this in to carry on.")).toHaveLength(2);
    type(/Steps up to the landing/, "7");
    type(/Steps after the landing/, "6");
  };
  const chosen = (name: RegExp) => screen.getByRole("button", { name }).getAttribute("aria-pressed");

  it("starts a home with no rail on the landing, and lets them have one that goes round it", async () => {
    const { sent } = catchOrder();
    landing(/^Yes, a home/);
    next();
    fireEvent.click(screen.getByRole("button", { name: /Stainless, slim/ }));
    expect(chosen(/None on the landing/)).toBe("true");
    expect(screen.getAllByText("$370").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: /One rail, all the way.*4 pieces/ }));
    expect(chosen(/One rail, all the way/)).toBe("true");
    expect(screen.getAllByText("$591").length).toBeGreaterThan(0);
    next();
    // The step and each side of the landing are still to be measured.
    details();
    oneStep();
    type(/Landing, up to the corner/, "1100");
    type(/Landing, after the corner/, "620");
    order();
    await waitFor(() => expect(screen.getByText("Thanks")).toBeInTheDocument());
    expect(sent().fields.handrailLanding).toMatch(/One rail carries on round, in 4 pieces: 1100 mm to the corner, then 620 mm to where the pitch line of the upper steps meets the landing/);
    expect(sent().fields.handrailSite).toBe("At a home");
    expect(sent().message).toMatch(/At the landing: The stairs turn one corner/);
    expect(sent().fields.handrailPrice).toMatch(/^\$591 incl\. GST/);
  });

  it("starts anywhere else with one rail that goes round the landing", () => {
    landing(/^No, a public place/);
    next();
    expect(chosen(/One rail, all the way/)).toBe("true");
    // The flat-top rail has no choice to make.
    fireEvent.click(screen.getByRole("button", { name: /^Flat-top rail/ }));
    expect(screen.queryByRole("button", { name: /One rail, all the way/ })).not.toBeInTheDocument();
    expect(screen.getByText(/The flat-top rail can't bend/)).toBeInTheDocument();
  });

  it("draws the corner, with each side of the landing as it is measured", () => {
    landing(/^Yes, a home/);
    const drawing = () => screen.getByRole("img", { name: /The stairs climb to a landing and turn/ });
    expect(drawing().getAttribute("aria-label")).toMatch(/a 90 degree corner to the right/);
    expect(within(drawing()).getByText("90°")).toBeInTheDocument();
    expect(within(drawing()).getByText("about 1 m")).toBeInTheDocument();
    // The last side stops where the slope of the upper steps comes down on the landing.
    expect(within(drawing()).getByText("about 0.7 m")).toBeInTheDocument();
    type(/Landing, up to the corner/, "1100");
    expect(within(drawing()).getByText("1.10 m")).toBeInTheDocument();
    expect(within(drawing()).queryByText("about 1 m")).toBeNull();
    type(/Landing, after the corner/, "970");
    expect(within(drawing()).getByText("0.97 m")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mine turn left" }));
    expect(drawing().getAttribute("aria-label")).toMatch(/a 90 degree corner to the left/);
    expect(screen.getByRole("button", { name: "Mine turn right" })).toBeInTheDocument();
  });

  it("asks for the steps again when the kind of stair changes, because the first count stops at the landing", () => {
    started("/handrails?step=2");
    count();
    fireEvent.click(within(screen.getByRole("navigation", { name: "Steps" })).getByRole("button", { name: /Stairs/ }));
    fireEvent.click(screen.getByRole("button", { name: /Landing, then straight on/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Yes, a home/ }));
    next();
    expect(screen.getByLabelText(/Steps up to the landing/)).toHaveValue("");
  });

  it("asks about a barrier before posts are ordered for stairs that climb over a metre", () => {
    open();
    straight();
    onPosts();
    next();
    count();
    next();
    next();
    expect(heading()).toBe("Check and order");
    const tick = screen.getByRole("checkbox", { name: /under 1 m, or there is already a barrier/ });
    expect(tick).toBeRequired();
    fireEvent.click(screen.getByRole("button", { name: /Fit it for me/ }));
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});
