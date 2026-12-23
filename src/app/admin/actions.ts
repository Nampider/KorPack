"use server";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import { setMessageDone } from "@/db/messages";
import {
  approveCompany,
  closeQuote,
  getQuoteForAdmin,
  rejectCompany,
  sendQuote,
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

function deliveryNote(emailed: boolean, email: string) {
  if (emailed) return `Emailed ${email}.`;
  return emailIsOn()
    ? "Saved, but the email failed. Please contact the buyer yourself."
    : "The buyer can see this in their account, but email is off, so please tell them yourself.";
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
  return { message: deliveryNote(emailed, quote.buyer.email) };
}

export async function markMessage(id: string, done: boolean): Promise<void> {
  if (!(await getAccount())?.isAdmin) throw new Error("Not allowed");
  if (!/^[0-9a-f-]{36}$/i.test(String(id)) || typeof done !== "boolean")
    throw new Error("Unknown message");
  await setMessageDone(getDb(), id, done);
  refresh();
}

export async function close(id: string): Promise<void> {
  await loadForAdmin(id);
  await closeQuote(getDb(), id);
  refresh();
}

export async function approveBuyer(id: string): Promise<void> {
  const quote = await loadForAdmin(id);
  await approveCompany(getDb(), quote.company.id);
  refresh();
}

export async function rejectBuyer(
  id: string,
  _previous: AdminResult,
  data: FormData,
): Promise<AdminResult> {
  const quote = await loadForAdmin(id);
  const message = String(data.get("message") ?? "").trim();
  if (!message || message.length > 2000)
    return { error: "Enter a message of up to 2,000 characters." };
  const changed = await rejectCompany(getDb(), quote.company.id, message);
  refresh();
  if (!changed) return { message: "This company was already rejected." };
  const emailed = await sendEmail(
    [quote.buyer.email],
    "An update on your KorPack request",
    `${message}\n\nSee your requests: ${siteLink("/quotes")}`,
  );
  return {
    message: `Company rejected. ${deliveryNote(emailed, quote.buyer.email)}`,
  };
}
