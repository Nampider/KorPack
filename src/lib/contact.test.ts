import test from "node:test";
import assert from "node:assert/strict";
import { readContactForm } from "./contact";

const read = (
  values: Record<string, string>,
  accountCompany: string | null = null,
) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return readContactForm(data, accountCompany);
};
const valid = { company: " Acme Beauty ", message: "Hello\r\n25,000 bottles" };

test("valid messages are trimmed and accepted", () => {
  assert.deepEqual(read(valid), {
    company: "Acme Beauty",
    message: "Hello\n25,000 bottles",
  });
  // 5,000 characters as the browser counts them, sent with longer line breaks.
  const message = "a\r\n".repeat(2499) + "ab";
  assert.ok(!("error" in read({ ...valid, message })));
});
test("a buyer with a company cannot send under another name", () => {
  const details = read(valid, "Real Company");
  assert.ok("company" in details && details.company === "Real Company");
});
test("missing and oversized messages are rejected", () => {
  assert.ok("error" in read({}));
  for (const change of [
    { company: "   " },
    { company: "a".repeat(201) },
    { message: " \n " },
    { message: "a".repeat(5001) },
  ])
    assert.ok("error" in read({ ...valid, ...change }), JSON.stringify(change));
});
