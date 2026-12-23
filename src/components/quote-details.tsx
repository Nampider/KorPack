import { count, money, unitPriceLabel } from "@/lib/catalog";
import {
  estimateCents,
  isExpired,
  lineCents,
  type Quote,
  type QuoteStatus,
} from "@/lib/quote";

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    dateStyle: "medium",
    timeZone: "America/Los_Angeles",
  });

/** Each side reads a status from its own point of view. */
const labels: Record<QuoteStatus, { buyer: string; admin: string }> = {
  requested: { buyer: "Waiting for our price", admin: "Needs a price" },
  quoted: { buyer: "Ready for your answer", admin: "Waiting for buyer" },
  accepted: { buyer: "Accepted", admin: "Accepted" },
  declined: { buyer: "Declined", admin: "Declined by buyer" },
  closed: { buyer: "We couldn’t offer a quote", admin: "Closed" },
};

export function QuoteBadges({
  quote,
  view,
}: {
  quote: Pick<Quote, "status" | "expiresAt" | "includesSample">;
  view: "buyer" | "admin";
}) {
  const waiting =
    quote.status === (view === "admin" ? "requested" : "quoted") &&
    !isExpired(quote);
  return (
    <span className="flex flex-wrap gap-2 text-sm font-semibold">
      <span
        className={`rounded-lg px-2.5 py-1 ${waiting ? "bg-sky-100 text-sky-800" : "bg-slate-100 text-slate-700"}`}
      >
        {isExpired(quote) ? "Expired" : labels[quote.status][view]}
      </span>
      {quote.includesSample && (
        <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900">
          Sample kit
        </span>
      )}
    </span>
  );
}

export function QuoteLines({ quote }: { quote: Quote }) {
  const final = quote.totalCents !== null;
  return (
    <div className="tabular-nums">
      <ul className="space-y-1">
        {quote.items.map((item) => {
          const mills = item.finalMills ?? item.estimateMills;
          return (
            <li key={item.sku} className="flex justify-between gap-4">
              <span>
                {count(item.quantity)} × {item.name}{" "}
                <span className="text-sm text-slate-600">
                  at {unitPriceLabel(mills / 1000)}
                </span>
              </span>
              <span>{money(lineCents(mills, item.quantity) / 100)}</span>
            </li>
          );
        })}
        {quote.includesSample && (
          <li className="flex justify-between gap-4">
            <span>Sample kit</span>
            <span>Free</span>
          </li>
        )}
        {quote.items.length > 0 && (
          <li className="flex justify-between gap-4 text-slate-600">
            <span>Freight</span>
            <span>
              {quote.freightCents === null
                ? "To be confirmed"
                : money(quote.freightCents / 100)}
            </span>
          </li>
        )}
      </ul>
      <p className="mt-2 flex justify-between gap-4 text-lg font-bold">
        <span>{final ? "Total" : "Estimated total"}</span>
        <span>
          {money((quote.totalCents ?? estimateCents(quote.items)) / 100)}
        </span>
      </p>
    </div>
  );
}
