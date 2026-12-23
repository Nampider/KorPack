import Link from "next/link";
import { notFound } from "next/navigation";
import { OfferForm } from "@/components/offer-form";
import {
  formatDate,
  QuoteBadges,
  QuoteLines,
} from "@/components/quote-details";
import { getDb } from "@/db";
import { getQuoteForAdmin } from "@/db/quotes";
import { getAccount } from "@/lib/account";
import type { CompanyStatus } from "@/lib/company";
import { close, reviewCompany } from "../actions";

export const metadata = { title: "Quote request" };

const companyText: Record<CompanyStatus, string> = {
  pending: "Not reviewed yet. Check that this buyer represents the company.",
  approved: "Approved",
  rejected: "Rejected",
};

export default async function AdminQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await getAccount())?.isAdmin) notFound();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const quote = await getQuoteForAdmin(getDb(), id);
  if (!quote) notFound();
  const { company, buyer, otherSamples } = quote;
  const open = quote.status === "requested" || quote.status === "quoted";
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <div className="mx-auto max-w-3xl space-y-10">
          <div>
            <Link href="/admin" className="text-sm text-sky-700 underline">
              All requests
            </Link>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <h1 className="page-title">Q-{quote.number}</h1>
              <QuoteBadges quote={quote} view="admin" />
            </div>
            <p className="mt-1 text-slate-600">
              Requested {formatDate(quote.createdAt)}
              {quote.status === "quoted" &&
                quote.expiresAt &&
                `, price valid until ${formatDate(quote.expiresAt)}`}
            </p>
          </div>

          {quote.includesSample && (
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              <strong>Sample kit requested.</strong> Free, including shipping.{" "}
              {otherSamples.length
                ? `This company also asked for one in ${otherSamples.map((sample) => `Q-${sample.number} (${formatDate(sample.createdAt)})`).join(", ")}.`
                : "This is the company’s first."}
            </p>
          )}

          <div>
            <h2 className="mb-3 text-xl font-bold">Items</h2>
            <QuoteLines quote={quote} />
          </div>

          <div>
            <h2 className="mb-3 text-xl font-bold">Buyer</h2>
            <dl className="space-y-3">
              {[
                ["Company", company.name],
                ["Contact", `${buyer.name}\n${buyer.email}\n${company.phone}`],
                ["Delivery address", quote.deliveryAddress],
                ["Notes", quote.notes || "None"],
                ["Company review", companyText[company.status]],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="font-medium break-words whitespace-pre-line">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-3">
              {company.status !== "approved" && (
                <form action={reviewCompany.bind(null, id, "approved")}>
                  <button className="primary-button">Approve company</button>
                </form>
              )}
              {company.status !== "rejected" && (
                <form action={reviewCompany.bind(null, id, "rejected")}>
                  <button className="secondary-button">Reject company</button>
                </form>
              )}
            </div>
          </div>

          {open && (
            <div>
              <h2 className="mb-3 text-xl font-bold">
                {quote.items.length ? "Your price" : "Sample kit"}
              </h2>
              <OfferForm
                id={id}
                items={quote.items}
                freightCents={quote.freightCents}
                message={quote.message}
                canSend={company.status === "approved"}
              />
              <form action={close.bind(null, id)} className="mt-6">
                <button className="text-sm text-slate-600 underline hover:text-rose-600">
                  Close this request without a quote
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
