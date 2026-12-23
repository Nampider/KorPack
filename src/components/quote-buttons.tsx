"use client";
import { useState, useTransition } from "react";
import { answer } from "@/app/quotes/actions";
import { SAMPLE_SKU, type CartItem } from "@/lib/catalog";
import { useStore } from "@/state/store";

export function AnswerButtons({
  id,
  quotedAt,
  total,
}: {
  id: string;
  quotedAt: Date;
  total: string;
}) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const send = (accept: boolean) =>
    startTransition(async () => {
      try {
        setError((await answer(id, quotedAt, accept)).error ?? "");
      } catch {
        setError("We couldn’t save your answer. Please try again.");
      }
    });
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button
          className="primary-button"
          disabled={pending}
          onClick={() => send(true)}
        >
          Accept {total}
        </button>
        <button
          className="secondary-button"
          disabled={pending}
          onClick={() => send(false)}
        >
          Decline
        </button>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        After you accept, we’ll send you an invoice.
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function ReorderButton({
  number,
  items,
  includesSample,
}: {
  number: number;
  items: CartItem[];
  includesSample: boolean;
}) {
  const { reorder, ready } = useStore();
  return (
    <button
      className="secondary-button"
      disabled={!ready}
      aria-label={`Add the items from Q-${number} to your order`}
      onClick={() =>
        reorder(
          items.length || !includesSample
            ? items
            : [{ sku: SAMPLE_SKU, qty: 1 }],
        )
      }
    >
      Request again
    </button>
  );
}
