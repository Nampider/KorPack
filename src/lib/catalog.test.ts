import test from "node:test";
import assert from "node:assert/strict";
import products from "@/data/products.json";
import {
  addCartItem,
  cartTotals,
  findProduct,
  isValidQuantity,
  SAMPLE_SKU,
  unitPrice,
} from "./catalog";
import { parseSavedCart } from "./storage";
const bottle = findProduct(products, "KP-BT101")!;
const cap = findProduct(products, "KP-CP204")!;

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
  assert.throws(() => addCartItem(products, [], bottle.id, 4999));
  assert.throws(() => addCartItem(products, [], "unknown", 5000));
  assert.throws(() =>
    addCartItem(products, [{ sku: bottle.id, qty: 10000000 }], bottle.id, 5000),
  );
});
test("merging lots crosses tiers and totals use cent rounding", () => {
  const initial = [{ sku: bottle.id, qty: 15000 }];
  const cart = addCartItem(products, initial, bottle.id, 10000);
  assert.deepEqual(initial, [{ sku: bottle.id, qty: 15000 }]);
  assert.deepEqual(cart, [{ sku: bottle.id, qty: 25000 }]);
  assert.deepEqual(cartTotals(products, cart), {
    subtotal: 2800,
    savings: 825,
    units: 25000,
    pallets: 3,
  });
  assert.equal(
    cartTotals(products, [{ sku: bottle.id, qty: 5001 }]).subtotal,
    725.15,
  );
});
test("sample-only drafts remain samples, are deduplicated, and have no pallet freight", () => {
  const sample = addCartItem(
    products,
    addCartItem(products, [], SAMPLE_SKU, 1),
    SAMPLE_SKU,
    1,
  );
  assert.deepEqual(sample, [{ sku: SAMPLE_SKU, qty: 1 }]);
  assert.equal(cartTotals(products, sample).subtotal, 0);
  assert.equal(cartTotals(products, sample).units, 0);
});
test("a saved cart keeps valid lines and ignores broken or outdated data", () => {
  const good = { sku: bottle.id, qty: 5000 };
  const read = (value: unknown) =>
    parseSavedCart(products, JSON.stringify(value));
  assert.deepEqual(read({ cart: [good] }), [good]);
  assert.deepEqual(
    read({
      cart: [
        { sku: "retired", qty: 5000 },
        { sku: cap.id, qty: cap.moq - 1 },
        good,
      ],
    }),
    [good],
  );
  assert.deepEqual(parseSavedCart(products, null), []);
  assert.deepEqual(parseSavedCart(products, "{broken"), []);
  for (const cart of [undefined, "x", [{ ...good, qty: -1 }], [good, good]])
    assert.deepEqual(read({ cart }), []);
});
