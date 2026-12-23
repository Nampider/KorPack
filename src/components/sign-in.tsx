import type { ReactNode } from "react";

export function SignIn({
  title,
  available,
  returnTo,
  children,
}: {
  title: string;
  /** False until Auth0 is set up. */
  available: boolean;
  returnTo: string;
  children: ReactNode;
}) {
  const query = `returnTo=${encodeURIComponent(returnTo)}`;
  return (
    <>
      <h1 className="page-title">{title}</h1>
      <p className="mt-2 text-slate-600">
        {available
          ? children
          : "Accounts aren’t available yet. You can still browse items and prices."}
      </p>
      {available && (
        // Plain links: these leave the site for the login page.
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            className="primary-button"
            href={`/auth/login?screen_hint=signup&${query}`}
          >
            Create account
          </a>
          <a className="secondary-button" href={`/auth/login?${query}`}>
            Sign in
          </a>
        </div>
      )}
    </>
  );
}

export function VerifyEmail() {
  return (
    <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
      Please verify your email using the link we sent you, then sign out and
      sign in again.
    </p>
  );
}
