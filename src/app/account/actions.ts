"use server";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import { registerCompany } from "@/db/accounts";
import { claimResend, MAX_RESENDS, releaseResend } from "@/db/verification";
import { getAccount } from "@/lib/account";
import { readCompanyForm, type CompanyDetails } from "@/lib/company";
import { sendVerificationEmail } from "@/lib/verification";

export interface CompanyFormState {
  details?: CompanyDetails;
  error?: string;
}

export async function saveCompany(
  _previous: CompanyFormState,
  data: FormData,
): Promise<CompanyFormState> {
  const { details, error } = readCompanyForm(data);
  const account = await getAccount();
  if (!account)
    return { details, error: "Your session has ended. Please sign in again." };
  if (error) return { details, error };
  await registerCompany(getDb(), account.identity, details);
  refresh();
  return {};
}

export interface ResendResult {
  message?: string;
  error?: string;
}

export async function resendVerification(): Promise<ResendResult> {
  const account = await getAccount();
  if (!account)
    return { error: "Your session has ended. Please sign in again." };
  if (account.emailVerified)
    return { message: "Your email is already verified. Reload the page." };
  const { auth0Id, email } = account.identity;
  const failed = { error: "We couldn’t send the email. Please try again." };
  try {
    const claim = await claimResend(getDb(), auth0Id);
    if (!claim)
      return {
        error: `We’ve already sent ${MAX_RESENDS} emails in the last hour. Check your spam folder, or try again later.`,
      };
    if (await sendVerificationEmail(auth0Id))
      return { message: `We sent a new link to ${email}.` };
    await releaseResend(getDb(), claim);
  } catch (error) {
    console.error("Verification email was not sent:", error);
  }
  return failed;
}
