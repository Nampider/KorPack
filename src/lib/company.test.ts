import test from "node:test";
import assert from "node:assert/strict";
import { readCompanyForm } from "./company";

const valid = {
  company: " Acme Beauty ",
  phone: "+1 (213) 555-0100",
  address: "1 Main St, Los Angeles, CA 90001, USA",
};
const read = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return readCompanyForm(data);
};

test("valid company details are trimmed and accepted", () => {
  assert.deepEqual(read(valid), {
    details: {
      name: "Acme Beauty",
      phone: valid.phone,
      deliveryAddress: valid.address,
    },
    error: null,
  });
  assert.equal(read({ ...valid, phone: "02-1234-5678" }).error, null);
});
test("missing, short, and oversized company details are rejected", () => {
  assert.ok(read({}).error);
  for (const change of [
    { company: "   " },
    { company: "a".repeat(201) },
    { phone: "12345" },
    { phone: "call me 5550100" },
    { address: "LA" },
    { address: "a".repeat(501) },
  ])
    assert.ok(read({ ...valid, ...change }).error, JSON.stringify(change));
});
