"use client";
import { useState } from "react";
import { SAMPLE_SKU } from "@/lib/catalog";
import { useStore } from "@/state/store";
export function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const { addItem, setCartOpen, ready } = useStore();
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width grid items-start gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-20">
        <div>
          <h1 className="page-title">Contact</h1>
          <p className="mt-2 text-slate-600">
            Ask for a quote or a custom design. This is a preview, so nothing is
            sent.
          </p>
          {submitted ? (
            <div role="status" className="mt-8 rounded-xl bg-[#F4F9FE] p-6">
              <h2 className="font-semibold">Your form is complete</h2>
              <p className="mt-1 text-slate-600">
                No message was sent, because this is a preview.
              </p>
              <button
                className="mt-4 font-semibold text-sky-700 underline"
                onClick={() => setSubmitted(false)}
              >
                Start again
              </button>
            </div>
          ) : (
            <form
              className="mt-8 space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(true);
              }}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Company" name="company" required />
                <Field label="Email" name="email" type="email" required />
              </div>
              <div>
                <label className="field-label" htmlFor="specs">
                  What do you need?
                </label>
                <textarea
                  id="specs"
                  name="specs"
                  rows={4}
                  required
                  maxLength={5000}
                  className="field"
                  placeholder="Items, quantities and delivery location"
                />
              </div>
              <button className="primary-button" type="submit">
                Check form
              </button>
            </form>
          )}
        </div>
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
      </div>
    </section>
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
