import { and, count, desc, eq, gt, isNull, sql } from "drizzle-orm";
import type { ContactDetails } from "@/lib/contact";
import type { Database } from "./products";
import { messages } from "./schema";

const HOUR = 60 * 60 * 1000;
export const MAX_PER_HOUR = 5;

/** Saves a message. Returns false if the sender reached the hourly limit. */
export async function saveMessage(
  db: Database,
  details: ContactDetails & { sender: string; email: string },
): Promise<boolean> {
  return db.transaction(async (tx) => {
    // Count a sender's messages one at a time, so a burst can't pass the limit.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${"korpack.messages:" + details.sender}))`,
    );
    const [recent] = await tx
      .select({ total: count() })
      .from(messages)
      .where(
        and(
          eq(messages.sender, details.sender),
          gt(messages.createdAt, new Date(Date.now() - HOUR)),
        ),
      );
    if (recent.total >= MAX_PER_HOUR) return false;
    await tx.insert(messages).values(details);
    return true;
  });
}

// Everything below is for KorPack staff only. Check isAdmin before calling.

export async function listMessages(db: Database, filter: "waiting" | "all") {
  return db
    .select({
      id: messages.id,
      company: messages.company,
      email: messages.email,
      message: messages.message,
      doneAt: messages.doneAt,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(filter === "waiting" ? isNull(messages.doneAt) : undefined)
    .orderBy(desc(messages.createdAt))
    .limit(200);
}

export async function countWaitingMessages(db: Database): Promise<number> {
  const [waiting] = await db
    .select({ total: count() })
    .from(messages)
    .where(isNull(messages.doneAt));
  return waiting.total;
}

export async function setMessageDone(db: Database, id: string, done: boolean) {
  await db
    .update(messages)
    .set({ doneAt: done ? new Date() : null })
    .where(eq(messages.id, id));
}
