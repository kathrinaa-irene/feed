// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("ignores a sell preview with non-finite cents and falls back to the local estimate", () => {
  harness.render(
    <TradeTicket
      marketKind="prediction"
      marketTitle="Will it rain tomorrow?"
      balancePts="100 pts"
      yesOddsPct={50}
      defaultAction="Sell"
      defaultAmount="10"
      sellPreview={{ grossProceedsCents: Number.NaN, feeCents: Number.POSITIVE_INFINITY, netProceedsCents: -500 }}
      error="   "
      onSubmit={() => {}}
    />,
  );

  // Local estimate: gross 500c, fee 1c, net 499c.
  expect(harness.container?.textContent).toContain("4.99 pts");
  expect(harness.container?.textContent).not.toContain("NaN");
  expect(harness.container?.textContent).not.toContain("∞");
  expect(harness.container?.querySelector('[role="alert"]')).toBeNull();
});

it("ignores a perp preview with non-finite cents and treats blank ticker/mark labels as absent", () => {
  harness.render(
    <TradeTicket
      marketKind="perp"
      marketTitle="SAMALT perp"
      balancePts="100 pts"
      ticker="   "
      markPricePts="  "
      indexPricePts=" 12.00 "
      defaultAmount="10"
      perpPreview={{ entryPriceCents: Number.POSITIVE_INFINITY, liquidationPriceCents: 500, feeCents: 10, priceImpactBps: 25 }}
      onSubmit={() => {}}
    />,
  );

  expect(harness.container?.textContent).toContain("Trade Market");
  expect(harness.container?.textContent).toContain("— / 12.00");
  expect(harness.container?.textContent).not.toContain("Est. fill");
  expect(harness.container?.textContent).not.toContain("∞");
});

it("keeps a valid perp preview but hides a non-finite price impact", () => {
  harness.render(
    <TradeTicket
      marketKind="perp"
      marketTitle="SAMALT perp"
      balancePts="100 pts"
      ticker=" SAMALT "
      defaultAmount="10"
      perpPreview={{ entryPriceCents: 1234, liquidationPriceCents: 1000, feeCents: 10, priceImpactBps: Number.POSITIVE_INFINITY }}
      onSubmit={() => {}}
    />,
  );

  expect(harness.container?.textContent).toContain("$SAMALT Perp");
  expect(harness.container?.textContent).toContain("Est. fill");
  expect(harness.container?.textContent).toContain("12.34 pts");
  expect(harness.container?.textContent).not.toContain("Infinity%");
});
