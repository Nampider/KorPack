"use server";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import {
  closeQuote,
  getQuoteForAdmin,
  sendQuote,
  setCompanyStatus,
} from "@/db/quotes";
import { getAccount } from "@/lib/account";
import { money } from "@/lib/catalog";
import { emailIsOn, sendEmail, siteLink } from "@/lib/email";
import { readOffer } from "@/lib/quote";

export interface AdminResult {
  error?: string;
  message?: string;
}

/** Actions are public endpoints, so every one must load its quote through this. */
async function loadForAdmin(id: string) {
  if (!(await getAccount())?.isAdmin) throw new Error("Not allowed");
  const quote = await getQuoteForAdmin(getDb(), id);
  if (!quote) throw new Error("Quote not found");
  return quote;
}

export async function submitOffer(
  id: string,
  _previous: AdminResult,
  data: FormData,
): Promise<AdminResult> {
  const quote = await loadForAdmin(id);
  const offer = readOffer(data, quote.items);
  if ("error" in offer) return offer;
  const problem = await sendQuote(getDb(), id, offer);
  if (problem) return problem;
  const sampleOnly = !quote.items.length;
  const { totalCents } = (await getQuoteForAdmin(getDb(), id))!;
  const emailed = await sendEmail(
    [quote.buyer.email],
    sampleOnly
      ? `Your KorPack sample kit (Q-${quote.number}) is approved`
      : `Your KorPack quote Q-${quote.number} is ready`,
    [
      sampleOnly
        ? "Your free sample kit is approved. There is nothing to pay."
        : `The total is ${money(totalCents! / 100)}, including freight.`,
      ...(offer.message ? ["", offer.message] : []),
      "",
      `See it here: ${siteLink("/quotes")}`,
    ].join("\n"),
  );
  refresh();
  return {
    message: emailed
      ? `Sent to ${quote.buyer.email}.`
      : emailIsOn()
        ? "Saved, but the email failed. Please contact the buyer yourself."
        : "Saved. The buyer can see it in their account, but no email was sent.",
  };
}

export async function close(id: string): Promise<void> {
  await loadForAdmin(id);
  await closeQuote(getDb(), id);
  refresh();
}

export async function reviewCompany(
  id: string,
  status: "approved" | "rejected",
): Promise<void> {
  const quote = await loadForAdmin(id);
  if (status !== "approved" && status !== "rejected")
    throw new Error("Unknown status");
  await setCompanyStatus(getDb(), quote.company.id, status);
  refresh();
}
