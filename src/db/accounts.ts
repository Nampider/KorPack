import { eq } from "drizzle-orm";
import type { CompanyDetails, CompanyStatus } from "@/lib/company";
import type { Database } from "./products";
import { companies, users } from "./schema";

/** Who Auth0 says is signed in. */
export interface Identity {
  auth0Id: string;
  email: string;
  name: string;
}
export interface Company extends CompanyDetails {
  id: string;
  /** Our own ID for the signed-in user, not the Auth0 one. */
  userId: string;
  status: CompanyStatus;
}

export async function findCompany(
  db: Database,
  auth0Id: string,
): Promise<Company | null> {
  const [company] = await db
    .select({
      id: companies.id,
      userId: users.id,
      name: companies.name,
      phone: companies.phone,
      deliveryAddress: companies.deliveryAddress,
      status: companies.status,
    })
    .from(users)
    .innerJoin(companies, eq(companies.id, users.companyId))
    .where(eq(users.auth0Id, auth0Id));
  return company ?? null;
}

/**
 * Saves a new user with a new, unapproved company. It never links to an existing
 * company, even one with the same name: that would expose the company's data.
 * Does nothing if the user already has a company.
 */
export async function registerCompany(
  db: Database,
  identity: Identity,
  details: CompanyDetails,
): Promise<void> {
  await db.transaction(async (tx) => {
    const [company] = await tx
      .insert(companies)
      .values(details)
      .returning({ id: companies.id });
    const added = await tx
      .insert(users)
      .values({ ...identity, companyId: company.id })
      .onConflictDoNothing({ target: users.auth0Id })
      .returning({ id: users.id });
    // The form was submitted twice: keep the first company only.
    if (!added.length)
      await tx.delete(companies).where(eq(companies.id, company.id));
  });
}
