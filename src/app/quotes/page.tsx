import Link from "next/link";
import { AnswerButtons, ReorderButton } from "@/components/quote-buttons";
import {
  formatDate,
  QuoteBadges,
  QuoteLines,
} from "@/components/quote-details";
import { SignIn } from "@/components/sign-in";
import { getDb } from "@/db";
import { listCompanyQuotes } from "@/db/quotes";
import { getAccount } from "@/lib/account";
import { auth0 } from "@/lib/auth0";
import { money } from "@/lib/catalog";
import { isExpired } from "@/lib/quote";

export const metadata = { title: "Quotes" };

export default async function QuotesPage() {
  const account = await getAccount();
  const quotes = account?.company
    ? await listCompanyQuotes(getDb(), account.company.id)
    : [];
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <div className="mx-auto max-w-3xl">
          {!account ? (
            <SignIn title="Quotes" available={!!auth0} returnTo="/quotes">
              Sign in to see your quotes.
            </SignIn>
          ) : (
            <>
              <h1 className="page-title">Quotes</h1>
              {!quotes.length && (
                <>
                  <p className="mt-2 text-slate-600">
                    You haven’t requested a quote yet. Add items to your order
                    to start.
                  </p>
                  <Link href="/#items" className="primary-button mt-6">
                    See items
                  </Link>
                </>
              )}
              <ul className="mt-6 divide-y divide-slate-200">
                {quotes.map((quote) => (
                  <li key={quote.id} className="space-y-4 py-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-semibold">
                        Q-{quote.number}{" "}
                        <span className="font-normal text-slate-600">
                          {formatDate(quote.createdAt)}
                        </span>
                      </h2>
                      <QuoteBadges quote={quote} view="buyer" />
                    </div>
                    <QuoteLines quote={quote} />
                    {quote.message && (
                      <p className="rounded-xl bg-[#F4F9FE] p-4 whitespace-pre-line">
                        {quote.message}
                      </p>
                    )}
                    {quote.status === "quoted" && quote.expiresAt && (
                      <p className="text-sm text-slate-600">
                        {isExpired(quote) ? "Expired" : "Valid until"}{" "}
                        {formatDate(quote.expiresAt)}
                      </p>
                    )}
                    {quote.status === "quoted" && !isExpired(quote) ? (
                      <AnswerButtons
                        id={quote.id}
                        quotedAt={quote.quotedAt!}
                        total={money(quote.totalCents! / 100)}
                      />
                    ) : (
                      quote.status !== "requested" &&
                      account.company?.status !== "rejected" && (
                        <ReorderButton
                          number={quote.number}
                          includesSample={quote.includesSample}
                          items={quote.items.map(({ sku, quantity }) => ({
                            sku,
                            qty: quantity,
                          }))}
                        />
                      )
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
