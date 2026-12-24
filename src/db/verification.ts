import { and, count, eq, lt, sql } from "drizzle-orm";
import type { Database } from "./products";
import { verificationEmails } from "./schema";

const HOUR = 60 * 60 * 1000;
export const MAX_RESENDS = 3;

/**
 * Counts a verification email before it is sent. Returns its ID, or null if the
 * account reached the hourly limit.
 */
export async function claimResend(
  db: Database,
  auth0Id: string,
): Promise<string | null> {
  return db.transaction(async (tx) => {
    // Count one click at a time, so a burst can't pass the limit.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${"korpack.verification:" + auth0Id}))`,
    );
    await tx
      .delete(verificationEmails)
      .where(
        and(
          eq(verificationEmails.auth0Id, auth0Id),
          lt(verificationEmails.createdAt, new Date(Date.now() - HOUR)),
        ),
      );
    const [recent] = await tx
      .select({ total: count() })
      .from(verificationEmails)
      .where(eq(verificationEmails.auth0Id, auth0Id));
    if (recent.total >= MAX_RESENDS) return null;
    const [claim] = await tx
      .insert(verificationEmails)
      .values({ auth0Id })
      .returning({ id: verificationEmails.id });
    return claim.id;
  });
}

/** Gives the attempt back when the email could not be sent. */
export async function releaseResend(db: Database, id: string) {
  await db.delete(verificationEmails).where(eq(verificationEmails.id, id));
}
