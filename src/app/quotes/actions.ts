"use server";
import { refresh } from "next/cache";
import { after } from "next/server";
import { getDb, getProducts } from "@/db";
import { answerQuote, createQuote } from "@/db/quotes";
import { adminEmails, getAccount } from "@/lib/account";
import { money } from "@/lib/catalog";
import { sendEmail, siteLink } from "@/lib/email";
import { lineCents, priceRequest } from "@/lib/quote";

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export interface RequestInput {
  id: string;
  cart: unknown;
  deliveryAddress: string;
  notes: string;
}

export async function requestQuote(
  input: RequestInput,
): Promise<{ number: number } | { error: string }> {
  const account = await getAccount();
  if (!account)
    return { error: "Your session has ended. Please sign in again." };
  if (!account.emailVerified)
    return { error: "Verify your email before requesting a quote." };
  const { company } = account;
  if (!company) return { error: "Add your company details first." };
  if (company.status === "rejected")
    return { error: "We can’t take requests from this account. Contact us." };

  const { id, deliveryAddress, notes } = input;
  if (
    typeof id !== "string" ||
    !uuid.test(id) ||
    typeof deliveryAddress !== "string" ||
    typeof notes !== "string"
  )
    return { error: "Something went wrong. Reload the page and try again." };
  const address = deliveryAddress.trim();
  if (address.length < 10 || address.length > 500)
    return { error: "Enter a full delivery address, including the country." };
  if (notes.length > 2000)
    return { error: "Keep your notes under 2,000 characters." };
  // Never trust prices from the browser: price the cart from our catalog.
  const priced = priceRequest(await getProducts(), input.cart);
  if (!priced)
    return {
      error:
        "Some items or minimums have changed. Reload the page and check your order.",
    };

  const quote = await createQuote(getDb(), {
    id,
    companyId: company.id,
    userId: company.userId,
    deliveryAddress: address,
    notes: notes.trim(),
    ...priced,
  });
  if (!quote)
    return {
      error: "You have 20 requests waiting. We’ll reply to those first.",
    };
  if (quote.isNew)
    after(() =>
      sendEmail(
        adminEmails(),
        `Quote request Q-${quote.number} from ${company.name}`,
        [
          `${company.name} (${account.identity.email}) asked for a quote.`,
          "",
          ...priced.items.map(
            (item) =>
              `${item.quantity.toLocaleString("en-US")} x ${item.name}: about ${money(lineCents(item.estimateMills, item.quantity) / 100)}`,
          ),
          ...(priced.includesSample ? ["Free sample kit"] : []),
          "",
          `Review it: ${siteLink(`/admin/${id}`)}`,
        ].join("\n"),
      ),
    );
  return { number: quote.number };
}

export async function answer(
  id: string,
  quotedAt: Date,
  accept: boolean,
): Promise<{ error?: string }> {
  const company = (await getAccount())?.company;
  if (!company)
    return { error: "Your session has ended. Please sign in again." };
  if (
    !uuid.test(String(id)) ||
    !(quotedAt instanceof Date) ||
    Number.isNaN(quotedAt.getTime()) ||
    typeof accept !== "boolean"
  )
    return { error: "Something went wrong. Reload the page and try again." };
  const quote = await answerQuote(getDb(), {
    id,
    companyId: company.id,
    quotedAt,
    accept,
  });
  refresh();
  if (!quote)
    return {
      error: "This quote has changed or expired. Please check it again.",
    };
  after(() =>
    sendEmail(
      adminEmails(),
      `Q-${quote.number} ${accept ? "accepted" : "declined"} by ${company.name}`,
      `${company.name} ${accept ? "accepted" : "declined"} quote Q-${quote.number}.\n\n${siteLink(`/admin/${id}`)}`,
    ),
  );
  return {};
}
