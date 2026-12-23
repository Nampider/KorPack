import "server-only";
import { cache } from "react";
import { getDb } from "@/db";
import { findCompany, type Company, type Identity } from "@/db/accounts";
import { auth0 } from "./auth0";

export interface Account {
  identity: Identity;
  emailVerified: boolean;
  /** KorPack staff: a verified email listed in ADMIN_EMAILS. */
  isAdmin: boolean;
  /** Null until the buyer has filled in their company details. */
  company: Company | null;
}

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

/** The signed-in buyer, or null. Call this before any account-only work. */
export const getAccount = cache(async (): Promise<Account | null> => {
  const user = (await auth0?.getSession())?.user;
  if (!user?.email) return null;
  const emailVerified = user.email_verified === true;
  return {
    identity: {
      auth0Id: user.sub,
      email: user.email,
      name: user.name ?? user.email,
    },
    emailVerified,
    isAdmin:
      emailVerified && adminEmails().includes(user.email.trim().toLowerCase()),
    company: await findCompany(getDb(), user.sub),
  };
});
