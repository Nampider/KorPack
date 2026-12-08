import test from "node:test";
import assert from "node:assert/strict";
import {
  addCartItem,
  cartTotals,
  findProduct,
  isValidQuantity,
  SAMPLE_SKU,
  unitPrice,
} from "./catalog";
import { parseSavedState } from "./storage";
const bottle = findProduct("KP-BT101")!;
const cap = findProduct("KP-CP204")!;

test("tier boundaries select the correct rate, including quantities above the last table band", () => {
  assert.equal(unitPrice(bottle, 9999), 0.145);
  assert.equal(unitPrice(bottle, 10000), 0.128);
  assert.equal(unitPrice(bottle, 24999), 0.128);
  assert.equal(unitPrice(bottle, 25000), 0.112);
  assert.equal(unitPrice(cap, 50000), 0.031);
  assert.equal(unitPrice(cap, 100000), 0.025);
  assert.equal(unitPrice(cap, 10000000), 0.025);
});
test("MOQ and finite whole-number constraints are enforced", () => {
  for (const qty of [0, -100, 4999, 5000.5, NaN, Infinity, 10000001])
    assert.equal(isValidQuantity(bottle, qty), false);
  assert.equal(isValidQuantity(bottle, 5000), true);
  assert.throws(() => addCartItem([], bottle.id, 4999));
  assert.throws(() => addCartItem([], "unknown", 5000));
  assert.throws(() =>
    addCartItem([{ sku: bottle.id, qty: 10000000 }], bottle.id, 5000),
  );
});
test("merging lots crosses tiers and totals use cent rounding", () => {
  const initial = [{ sku: bottle.id, qty: 15000 }];
  const cart = addCartItem(initial, bottle.id, 10000);
  assert.deepEqual(initial, [{ sku: bottle.id, qty: 15000 }]);
  assert.deepEqual(cart, [{ sku: bottle.id, qty: 25000 }]);
  assert.deepEqual(cartTotals(cart, "DDP Los Angeles"), {
    subtotal: 2800,
    savings: 825,
    units: 25000,
    pallets: 3,
    shipping: 420,
    total: 3220,
  });
  assert.equal(
    cartTotals([{ sku: bottle.id, qty: 5001 }], "FOB Busan").subtotal,
    725.15,
  );
});
test("sample-only drafts remain samples, are deduplicated, and have no pallet freight", () => {
  const sample = addCartItem(addCartItem([], SAMPLE_SKU, 1), SAMPLE_SKU, 1);
  assert.deepEqual(sample, [{ sku: SAMPLE_SKU, qty: 1 }]);
  assert.equal(cartTotals(sample, "DDP Los Angeles").total, 0);
  assert.equal(cartTotals(sample, "DDP Los Angeles").units, 0);
  const saved = {
    cart: [],
    orders: [
      {
        poNumber: "DEMO-1",
        date: "Dec 07, 2026",
        status: "Demo draft",
        destination: "Guest",
        items: sample,
        freight: "FOB Busan",
        total: 0,
      },
    ],
    freight: "FOB Busan",
  };
  assert.deepEqual(parseSavedState(JSON.stringify(saved)), saved);
});
test("storage rejects invalid JSON, unknown SKUs, duplicate lines, malformed history, and invalid quantities", () => {
  const valid = {
    cart: [{ sku: bottle.id, qty: 5000 }],
    orders: [],
    freight: "FOB Busan",
  };
  assert.deepEqual(parseSavedState(JSON.stringify(valid)), valid);
  for (const value of [
    "{broken",
    JSON.stringify({ ...valid, cart: [{ sku: "gone", qty: 5000 }] }),
    JSON.stringify({ ...valid, cart: [{ sku: bottle.id, qty: -1 }] }),
    JSON.stringify({ ...valid, cart: [...valid.cart, ...valid.cart] }),
    JSON.stringify({ ...valid, orders: [{}] }),
    JSON.stringify({ ...valid, freight: "other" }),
  ])
    assert.equal(parseSavedState(value), null);
});
