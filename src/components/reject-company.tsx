"use client";
import { startTransition, useActionState } from "react";
import { rejectBuyer } from "@/app/admin/actions";
import { REJECTION_MESSAGE } from "@/lib/company";

export function RejectCompany({
  quoteId,
  rejected,
}: {
  quoteId: string;
  rejected: boolean;
}) {
  const [state, action, pending] = useActionState(
    rejectBuyer.bind(null, quoteId),
    {},
  );
  return (
    <div className="mt-4">
      {!rejected && (
        <details>
          <summary className="cursor-pointer text-sm text-slate-600 underline hover:text-rose-600">
            Reject company
          </summary>
          <form
            className="mt-4 space-y-4 rounded-xl border border-slate-200 p-4"
            // Submitting this way keeps the message if something needs fixing.
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              startTransition(() => action(data));
            }}
          >
            <p className="text-sm text-slate-600">
              This closes all of the company’s open requests and stops new ones.
              The buyer sees this message on their requests and by email.
            </p>
            <div>
              <label className="field-label" htmlFor="rejection">
                Message to buyer
              </label>
              <textarea
                id="rejection"
                name="message"
                className="field"
                rows={4}
                required
                maxLength={2000}
                defaultValue={REJECTION_MESSAGE}
              />
            </div>
            <button
              className="secondary-button text-rose-700"
              disabled={pending}
            >
              {pending ? "Rejecting…" : "Reject and notify buyer"}
            </button>
          </form>
        </details>
      )}
      {state.error && (
        <p role="alert" className="mt-2 text-sm font-medium text-rose-600">
          {state.error}
        </p>
      )}
      {rejected && state.message && (
        <p role="status" className="text-sm font-medium text-slate-700">
          {state.message}
        </p>
      )}
    </div>
  );
}
