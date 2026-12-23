import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { formatDate } from "@/components/quote-details";
import { getDb } from "@/db";
import { listMessages } from "@/db/messages";
import { getAccount } from "@/lib/account";
import { emailIsOn } from "@/lib/email";
import { markMessage } from "../actions";

export const metadata = { title: "Messages" };

const filters = [
  ["waiting", "Waiting"],
  ["all", "All"],
] as const;

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  if (!(await getAccount())?.isAdmin) notFound();
  const filter = (await searchParams).show === "all" ? "all" : "waiting";
  const messages = await listMessages(getDb(), filter);
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <div className="mx-auto max-w-4xl">
          <AdminNav current="/admin/messages" />
          <h1 className="page-title">Messages</h1>
          {!emailIsOn() && (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              Email is off. Check this page for new messages.
            </p>
          )}
          <nav
            aria-label="Filter messages"
            className="mt-6 flex flex-wrap gap-1"
          >
            {filters.map(([value, label]) => (
              <Link
                key={value}
                href={`/admin/messages?show=${value}`}
                aria-current={filter === value ? "page" : undefined}
                className={`rounded-lg px-3 py-2.5 text-sm ${filter === value ? "bg-sky-100 font-semibold text-sky-800" : "font-medium text-slate-600 hover:bg-sky-50"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          {!messages.length && (
            <p className="mt-6 text-slate-600">Nothing here right now.</p>
          )}
          <ul className="mt-4 divide-y divide-slate-200">
            {messages.map((message) => (
              <li key={message.id} className="space-y-3 py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h2 className="min-w-0 font-semibold break-words">
                    {message.company}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {formatDate(message.createdAt)}
                    {message.doneAt && ", done"}
                  </p>
                </div>
                <a
                  href={`mailto:${encodeURIComponent(message.email).replace("%40", "@")}`}
                  className="text-sm break-all text-sky-700 underline"
                >
                  {message.email}
                </a>
                <p className="break-words whitespace-pre-line">
                  {message.message}
                </p>
                <form
                  action={markMessage.bind(null, message.id, !message.doneAt)}
                >
                  <button
                    className="text-sm text-slate-600 underline hover:text-sky-700"
                    aria-label={`${message.doneAt ? "Move back to waiting" : "Mark as done"}: ${message.company}`}
                  >
                    {message.doneAt ? "Move back to waiting" : "Mark as done"}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
