"use client";
import { startTransition, useActionState, useState } from "react";
import { sendMessage, type ContactResult } from "@/app/contact/actions";
import { SAMPLE_SKU } from "@/lib/catalog";
import { MAX_MESSAGE } from "@/lib/contact";
import { useStore } from "@/state/store";
/** For signed-in buyers with a verified email. Asks for a company if unknown. */
export function ContactForm({ askCompany }: { askCompany: boolean }) {
  // A new key starts a fresh, empty form.
  const [formKey, setFormKey] = useState(0);
  return (
    <MessageForm
      key={formKey}
      askCompany={askCompany}
      onRestart={() => setFormKey((key) => key + 1)}
    />
  );
}
export function SampleKit() {
  const { addItem, setCartOpen, ready } = useStore();
  return (
    <div className="rounded-xl bg-[#F4F9FE] p-6 lg:p-8">
      <h2 className="font-semibold">Want to test first?</h2>
      <p className="mt-1 text-slate-600">Add a free sample kit.</p>
      <button
        disabled={!ready}
        className="secondary-button mt-4 text-sky-700"
        onClick={() => {
          addItem(SAMPLE_SKU, 1);
          setCartOpen(true);
        }}
      >
        Add sample kit
      </button>
    </div>
  );
}
function MessageForm({
  askCompany,
  onRestart,
}: {
  askCompany: boolean;
  onRestart: () => void;
}) {
  const [state, action, pending] = useActionState<ContactResult, FormData>(
    sendMessage,
    {},
  );
  if (state.sentTo)
    return (
      <div role="status" className="mt-8 rounded-xl bg-[#F4F9FE] p-6">
        <h2 className="font-semibold">Message sent</h2>
        <p className="mt-1 break-words text-slate-600">
          Thank you. We’ll reply to {state.sentTo}.
        </p>
        <button
          className="mt-4 font-semibold text-sky-700 underline"
          onClick={onRestart}
        >
          Send another message
        </button>
      </div>
    );
  return (
    <form
      className="mt-8 space-y-5"
      // Submitting this way keeps typed values if something needs fixing.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      {askCompany && (
        <Field
          label="Company"
          name="company"
          autoComplete="organization"
          required
        />
      )}
      <div>
        <label className="field-label" htmlFor="message">
          What do you need?
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          maxLength={MAX_MESSAGE}
          className="field"
          placeholder="Items, quantities and delivery location"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {state.error}
        </p>
      )}
      <button className="primary-button" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
export function Field({
  label,
  name,
  type = "text",
  required = false,
  autoComplete,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        maxLength={200}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        className="field"
      />
    </div>
  );
}
