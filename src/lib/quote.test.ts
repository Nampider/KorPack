import test from "node:test";
import assert from "node:assert/strict";
import products from "@/data/products.json";
import { SAMPLE_SKU } from "./catalog";
import { isExpired, parseDollars, priceRequest, readOffer } from "./quote";

test("dollar amounts become exact whole numbers", () => {
  assert.equal(parseDollars("1,234.5", 2), 123450);
  assert.equal(parseDollars("$0.145", 3), 145);
  assert.equal(parseDollars("0", 2), 0);
  for (const text of ["", "-1", "1.234", "abc", "1e3", "12,34", "1."])
    assert.equal(parseDollars(text, 2), null, text);
});
test("requests are priced from our catalog, and samples are marked", () => {
  const cart = [
    { sku: "KP-BT101", qty: 25000, price: 0.001 },
    { sku: SAMPLE_SKU, qty: 1 },
  ];
  assert.deepEqual(priceRequest(products, cart), {
    includesSample: true,
    items: [
      {
        sku: "KP-BT101",
        name: "Clear PET bottle, 250 ml",
        quantity: 25000,
        estimateMills: 112,
      },
    ],
  });
  assert.deepEqual(priceRequest(products, [{ sku: SAMPLE_SKU, qty: 1 }]), {
    includesSample: true,
    items: [],
  });
  for (const bad of [
    null,
    [],
    [{ sku: "gone", qty: 5000 }],
    [{ sku: "KP-BT101", qty: 1 }],
    [{ sku: SAMPLE_SKU, qty: 2 }],
  ])
    assert.equal(priceRequest(products, bad), null);
});
test("offers need a price for every item, and default to 14 days", () => {
  const items = [{ sku: "A", name: "Item A" }];
  const read = (values: Record<string, string>, lines = items) => {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    return readOffer(data, lines, new Date("2026-12-01T00:00:00Z"));
  };
  const good = { "price-A": "0.11", freight: "380" };
  assert.deepEqual(read(good), {
    prices: new Map([["A", 110]]),
    freightCents: 38000,
    expiresAt: new Date("2026-12-15T00:00:00Z"),
    message: "",
  });
  const bad: Record<string, string>[] = [
    { "price-A": "0" },
    { freight: "" },
    { days: "91" },
  ];
  for (const change of bad) assert.ok("error" in read({ ...good, ...change }));
  const sample = read({ freight: "50" }, []);
  assert.ok(!("error" in sample) && sample.freightCents === 0);
});
test("only unanswered quotes expire", () => {
  const expiresAt = new Date("2026-01-01");
  assert.equal(isExpired({ status: "quoted", expiresAt }), true);
  assert.equal(isExpired({ status: "accepted", expiresAt }), false);
});
