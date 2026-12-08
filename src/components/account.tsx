"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/state/store";
import { Field } from "./contact";
export function Account() {
  const [tab, setTab] = useState<"signin" | "register">("signin");
  const { user, setUser, notify } = useStore();
  const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setUser({
      name: String(data.get("name") || "Demo Buyer"),
      company: String(data.get("company") || "Demo Sourcing Company"),
      email: String(data.get("email")),
    });
    notify("Demo buyer session started. No account was created.");
    router.push("/catalog");
  }
  function demoLogin() {
    setUser({
      name: "Alex Kim",
      company: "Demo Beauty Sourcing",
      email: "buyer@example.com",
    });
    notify("Demo buyer session started.");
    router.push("/");
  }
  return (
    <section className="min-h-[80vh] bg-[#F4F9FE] py-14 sm:py-20">
      <div className="mx-auto max-w-lg px-6">
        <h1 className="mb-6 text-center text-3xl font-extrabold">
          Corporate Buyer Portal
        </h1>
        <div className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-slate-200/60">
          <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/70">
            {(["signin", "register"] as const).map((value) => (
              <button
                key={value}
                onClick={() => setTab(value)}
                aria-pressed={tab === value}
                className={`py-4 text-sm font-semibold ${tab === value ? "border-b-2 border-sky-600 bg-white text-sky-700" : "text-slate-500"}`}
              >
                {value === "signin"
                  ? "Corporate Sign In"
                  : "Create B2B Account"}
              </button>
            ))}
          </div>
          <div className="p-7 sm:p-9">
            <div className="mb-6 space-y-3 rounded-2xl bg-[#F4F9FE] p-4">
              <h2 className="text-sm font-bold text-sky-800">
                Explore the Buyer Portal
              </h2>
              <p className="text-sm text-slate-600">
                Demo mode. Use sample details; no password or real account is
                needed. The demo session lasts for this visit only.
              </p>
              <button
                type="button"
                className="primary-button text-xs"
                onClick={demoLogin}
              >
                1-Click Demo Login
              </button>
            </div>
            <form key={tab} className="space-y-4" onSubmit={submit}>
              {tab === "register" && (
                <>
                  <Field
                    label="Company / Organization Name *"
                    name="company"
                    placeholder="Example Beauty Co."
                    required
                  />
                  <Field
                    label="Buyer Full Name *"
                    name="name"
                    placeholder="Alex Kim"
                    required
                  />
                  <div>
                    <label htmlFor="business-category" className="field-label">
                      Primary Packaging Category
                    </label>
                    <select id="business-category" className="field">
                      <option>Cosmetics &amp; Skincare Packaging</option>
                      <option>Household &amp; Retail Goods</option>
                      <option>Beverage &amp; Food Grade Bottles</option>
                      <option>OEM / Contract Filling</option>
                    </select>
                  </div>
                </>
              )}
              <Field
                label="Corporate Email Address *"
                name="email"
                type="email"
                placeholder="buyer@example.com"
                required
              />
              <button className="primary-button w-full" type="submit">
                {tab === "signin"
                  ? "Preview Sign In"
                  : "Preview Corporate Account"}
              </button>
            </form>
            {user && (
              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                <p className="text-xs text-slate-500">Current demo buyer</p>
                <p className="text-sm font-bold">{user.company}</p>
                <p className="text-sm break-all text-slate-600">{user.email}</p>
                <button
                  className="secondary-button"
                  onClick={() => {
                    setUser(null);
                    notify("Demo buyer signed out.");
                  }}
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
