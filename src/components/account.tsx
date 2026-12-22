"use client";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/state/store";
import { Field } from "./contact";
export function Account() {
  const { user, setUser, notify } = useStore();
  const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setUser({
      name: "Demo buyer",
      company: String(data.get("company")),
      email: String(data.get("email")),
    });
    notify("Signed in for this visit. No account was created.");
    router.push("/");
  }
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <div className="mx-auto max-w-md">
          {user ? (
            <>
              <h1 className="page-title">Account</h1>
              <p className="mt-4 font-semibold break-words">{user.company}</p>
              <p className="break-all text-slate-600">{user.email}</p>
              <button
                className="secondary-button mt-6"
                onClick={() => {
                  setUser(null);
                  notify("Signed out.");
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <h1 className="page-title">Sign in</h1>
              <p className="mt-2 text-slate-600">
                This is a preview. Use made-up details; no password needed.
              </p>
              <form className="mt-8 space-y-5" onSubmit={submit}>
                <Field label="Company" name="company" required />
                <Field label="Email" name="email" type="email" required />
                <button className="primary-button" type="submit">
                  Sign in
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
