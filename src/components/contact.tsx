"use client";
import { useState } from "react";
import { SAMPLE_SKU } from "@/lib/catalog";
import { useStore } from "@/state/store";
export function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const { addItem, setCartOpen, ready } = useStore();
  return (
    <section className="min-h-[80vh] py-12 sm:py-16">
      <div className="page-width">
        <div className="mb-10 max-w-3xl">
          <span className="text-xs font-bold tracking-wider text-sky-600 uppercase">
            Enterprise Packaging Support
          </span>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Contact &amp; Custom Quotes
          </h1>
          <p className="mt-3 text-slate-600">
            Discuss bulk sourcing, custom molds, Pantone matching, and sample
            kits with the KorPack account desk.
          </p>
        </div>
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200/80 p-7 shadow-xs sm:p-9 lg:col-span-7">
            <h2 className="text-xl font-bold">
              Bulk Inquiry or Sample Request
            </h2>
            <p className="mt-2 mb-6 text-sm text-slate-500">
              Demo form • Use sample details. Nothing is sent or stored.
            </p>
            {submitted ? (
              <div
                role="status"
                className="space-y-3 rounded-2xl bg-sky-50 p-6"
              >
                <h3 className="font-bold text-sky-800">
                  Demo inquiry complete
                </h3>
                <p className="text-sm text-slate-600">
                  Your form passed validation. This preview does not send emails
                  or create a sales ticket.
                </p>
                <button
                  className="font-semibold text-sky-700 underline"
                  onClick={() => setSubmitted(false)}
                >
                  Create another demo inquiry
                </button>
              </div>
            ) : (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  setSubmitted(true);
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Company / Retail Chain Name *"
                    name="company"
                    placeholder="Example Beauty Co."
                    required
                  />
                  <Field
                    label="Contact Person & Title *"
                    name="contact"
                    placeholder="Alex Kim, Senior Buyer"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Corporate Email *"
                    name="email"
                    type="email"
                    placeholder="buyer@example.com"
                    required
                  />
                  <Field
                    label="Phone / WhatsApp / KakaoTalk"
                    name="phone"
                    type="tel"
                    placeholder="Business contact number"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="volume">
                      Estimated Order Volume *
                    </label>
                    <select
                      id="volume"
                      name="volume"
                      className="field"
                      defaultValue="20k"
                      required
                    >
                      <option value="5k">5,000–20,000 units</option>
                      <option value="20k">20,000–100,000 units</option>
                      <option value="100k">100,000–500,000 units</option>
                      <option value="500k">500,000+ units</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="inquiry">
                      Inquiry Type
                    </label>
                    <select id="inquiry" name="inquiry" className="field">
                      <option>Bulk Volume Price Quote</option>
                      <option>Physical Sample Kit</option>
                      <option>Custom Mold / Pantone Matching</option>
                      <option>Corporate Credit Terms</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="field-label" htmlFor="specs">
                    Required SKUs or Project Specifications *
                  </label>
                  <textarea
                    id="specs"
                    name="specs"
                    rows={4}
                    required
                    maxLength={5000}
                    className="field"
                    placeholder="List item codes, neck sizes, quantities, target delivery port, and custom logo requirements…"
                  />
                </div>
                <button className="primary-button w-full" type="submit">
                  Preview Quote Request
                </button>
              </form>
            )}
          </div>
          <aside className="space-y-6 lg:col-span-5">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-[#F4F9FE] p-7">
              <h2 className="text-lg font-bold">
                Dedicated B2B Key Account Desk
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Factory-direct packaging guidance, container planning, and
                tailored volume pricing.
              </p>
              <dl className="space-y-3 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <dt>Seoul Export Desk</dt>
                  <dd className="font-mono font-semibold">+82 2-6004-8820</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt>Wholesale Email</dt>
                  <dd className="font-mono text-sky-700">bulk@korpack.com</dd>
                </div>
              </dl>
              <p className="text-xs text-slate-500">
                Contact details supplied by the design reference; verification
                pending.
              </p>
            </div>
            <div className="space-y-4 rounded-3xl border border-slate-200 p-7">
              <h2 className="font-bold">
                Manufacturing &amp; Distribution Hubs
              </h2>
              <div className="rounded-2xl bg-slate-50 p-4">
                <h3 className="text-sm font-bold">
                  Incheon &amp; Busan Manufacturing Hub
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Injection and blow-molding supply for global packaging
                  programs.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <h3 className="text-sm font-bold">
                  North America West Coast Logistics
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Los Angeles distribution and pallet dispatch.
                </p>
              </div>
            </div>
            <div className="space-y-4 rounded-3xl bg-sky-600 p-7 text-white">
              <span className="text-xs font-bold uppercase">
                For Qualified Buyers
              </span>
              <h2 className="text-xl font-bold">
                Complimentary R&amp;D Sample Kit
              </h2>
              <p className="text-sm leading-relaxed text-sky-100">
                Test bottle clarity, pump dosage, and cap torque fit before
                committing to a bulk PO.
              </p>
              <button
                disabled={!ready}
                className="secondary-button w-full text-sky-700"
                onClick={() => {
                  addItem(SAMPLE_SKU, 1);
                  setCartOpen(true);
                }}
              >
                + Add Sample Kit to Demo Order
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
export function Field({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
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
        placeholder={placeholder}
        required={required}
        maxLength={200}
        className="field"
      />
    </div>
  );
}
