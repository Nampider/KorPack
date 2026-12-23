import Link from "next/link";
import { getDb } from "@/db";
import { countWaitingMessages } from "@/db/messages";

/** For staff pages only. Check isAdmin before showing it. */
export async function AdminNav({
  current,
}: {
  current: "/admin" | "/admin/messages";
}) {
  const waiting = await countWaitingMessages(getDb());
  return (
    <nav aria-label="Admin" className="mb-6 flex flex-wrap gap-6">
      {[
        ["/admin", "Quote requests"],
        ["/admin/messages", waiting ? `Messages (${waiting})` : "Messages"],
      ].map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={current === href ? "page" : undefined}
          className={`border-b-2 py-2 text-sm ${current === href ? "border-sky-600 font-semibold text-sky-800" : "border-transparent font-medium text-slate-600 hover:text-sky-700"}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
