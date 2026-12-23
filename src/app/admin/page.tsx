import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { formatDate, QuoteBadges } from "@/components/quote-details";
import { getDb } from "@/db";
import { listAllQuotes, type QuoteFilter } from "@/db/quotes";
import { getAccount } from "@/lib/account";
import { money } from "@/lib/catalog";
import { emailIsOn } from "@/lib/email";
import { estimateCents } from "@/lib/quote";

export const metadata = { title: "Admin" };

const filters: [QuoteFilter, string][] = [
  ["open", "Needs a price"],
  ["samples", "Sample kits"],
  ["all", "All"],
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  if (!(await getAccount())?.isAdmin) notFound();
  const { show } = await searchParams;
  const filter = filters.find(([value]) => value === show)?.[0] ?? "open";
  const quotes = await listAllQuotes(getDb(), filter);
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <div className="mx-auto max-w-4xl">
          <AdminNav current="/admin" />
          <h1 className="page-title">Quote requests</h1>
          {!emailIsOn() && (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              Email is off. Check this page for new requests, and tell buyers
              yourself when their quote is ready.
            </p>
          )}
          <nav
            aria-label="Filter requests"
            className="mt-6 flex flex-wrap gap-1"
          >
            {filters.map(([value, label]) => (
              <Link
                key={value}
                href={`/admin?show=${value}`}
                aria-current={filter === value ? "page" : undefined}
                className={`rounded-lg px-3 py-2.5 text-sm ${filter === value ? "bg-sky-100 font-semibold text-sky-800" : "font-medium text-slate-600 hover:bg-sky-50"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          {!quotes.length && (
            <p className="mt-6 text-slate-600">Nothing here right now.</p>
          )}
          <ul className="mt-4 divide-y divide-slate-200">
            {quotes.map((quote) => (
              <li key={quote.id}>
                <Link
                  href={`/admin/${quote.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-sky-50"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold break-words">
                      {quote.company}
                    </span>
                    <span className="text-sm text-slate-600 tabular-nums">
                      Q-{quote.number}, {formatDate(quote.createdAt)},{" "}
                      {money(
                        (quote.totalCents ?? estimateCents(quote.items)) / 100,
                      )}
                      {quote.totalCents === null && " estimated"}
                    </span>
                  </span>
                  <QuoteBadges quote={quote} view="admin" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
