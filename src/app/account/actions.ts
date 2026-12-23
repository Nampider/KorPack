"use server";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import { registerCompany } from "@/db/accounts";
import { getAccount } from "@/lib/account";
import { readCompanyForm, type CompanyDetails } from "@/lib/company";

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
