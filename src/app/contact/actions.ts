"use server";
import { after } from "next/server";
import { getDb } from "@/db";
import { saveMessage } from "@/db/messages";
import { adminEmails, getAccount } from "@/lib/account";
import { readContactForm } from "@/lib/contact";
import { sendEmail, siteLink } from "@/lib/email";

export interface ContactResult {
  /** The address we will reply to, once the message is saved. */
  sentTo?: string;
  error?: string;
}

export async function sendMessage(
  _previous: ContactResult,
  data: FormData,
): Promise<ContactResult> {
  const account = await getAccount();
  if (!account)
    return { error: "Your session has ended. Please sign in again." };
  if (!account.emailVerified)
    return { error: "Verify your email before sending a message." };
  const details = readContactForm(data, account.company?.name ?? null);
  if ("error" in details) return details;
  const { auth0Id: sender, email } = account.identity;
  try {
    if (!(await saveMessage(getDb(), { ...details, sender, email })))
      return {
        error:
          "You’ve reached the limit of 5 messages an hour. Please try again later.",
      };
  } catch (error) {
    console.error("Contact message was not saved:", error);
    return { error: "We couldn’t send your message. Please try again." };
  }
  after(() =>
    sendEmail(
      adminEmails(),
      `Message from ${details.company}`,
      `${details.company} (${email}) wrote:\n\n${details.message}\n\nSee all messages: ${siteLink("/admin/messages")}`,
    ),
  );
  return { sentTo: email };
}
