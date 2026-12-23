"use client";
import { startTransition, useActionState } from "react";
import { submitOffer } from "@/app/admin/actions";
import { count } from "@/lib/catalog";
import { QUOTE_DAYS, type QuoteItem } from "@/lib/quote";

export function OfferForm({
  id,
  items,
  freightCents,
  message,
  canSend,
}: {
  id: string;
  items: QuoteItem[];
  freightCents: number | null;
  message: string;
  canSend: boolean;
}) {
  const [state, action, pending] = useActionState(
    submitOffer.bind(null, id),
    {},
  );
  const revising = items.some((item) => item.finalMills !== null);
  return (
    <form
      className="space-y-5"
      // Submitting this way keeps typed values if something needs fixing.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      {items.map((item) => (
        <MoneyField
          key={item.sku}
          name={`price-${item.sku}`}
          label={`Price each: ${item.name} (${count(item.quantity)})`}
          defaultValue={(
            (item.finalMills ?? item.estimateMills) / 1000
          ).toFixed(3)}
        />
      ))}
      {items.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2">
          <MoneyField
            name="freight"
            label="Freight"
            defaultValue={
              freightCents === null ? "" : (freightCents / 100).toFixed(2)
            }
          />
          <div>
            <label className="field-label" htmlFor="days">
              Valid for (days)
            </label>
            <input
              id="days"
              name="days"
              className="field"
              type="number"
              min={1}
              max={90}
              required
              defaultValue={QUOTE_DAYS}
            />
          </div>
        </div>
      )}
      <div>
        <label className="field-label" htmlFor="message">
          Message to buyer (optional)
        </label>
        <textarea
          id="message"
          name="message"
          className="field"
          rows={3}
          maxLength={2000}
          defaultValue={message}
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {state.error}
        </p>
      )}
      <button
        className="primary-button"
        type="submit"
        disabled={pending || !canSend}
      >
        {pending
          ? "Sending…"
          : !items.length
            ? "Approve free sample"
            : revising
              ? "Send new price"
              : "Send quote"}
      </button>
      {!canSend && (
        <p className="text-sm text-slate-600">
          Approve the company first, then you can send this.
        </p>
      )}
      {state.message && (
        <p role="status" className="text-sm font-medium text-slate-700">
          {state.message}
        </p>
      )}
    </form>
  );
}

function MoneyField({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={name}>
        {label}, in US dollars
      </label>
      <input
        id={name}
        name={name}
        className="field tabular-nums"
        inputMode="decimal"
        required
        defaultValue={defaultValue}
      />
    </div>
  );
}
