"use client";
import { useActionState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { resendVerification, type ResendResult } from "@/app/account/actions";

export function VerifyEmailActions({ canResend }: { canResend: boolean }) {
  const [state, action, pending] = useActionState<ResendResult>(
    resendVerification,
    {},
  );
  const pathname = usePathname();
  const stillWaiting = useSearchParams().has("checked");
  // Signing in again is how the site learns that the email is verified. Auth0
  // usually remembers the buyer, so they come straight back.
  const returnTo = encodeURIComponent(`${pathname}?checked=1`);
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-3">
        <a className="primary-button" href={`/auth/login?returnTo=${returnTo}`}>
          I’ve verified my email
        </a>
        {canResend && (
          <form action={action}>
            <button
              className="secondary-button"
              type="submit"
              disabled={pending}
            >
              {pending ? "Sending…" : "Resend email"}
            </button>
          </form>
        )}
      </div>
      {state.error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-rose-700">
          {state.error}
        </p>
      ) : state.message ? (
        <p role="status" className="mt-3 text-sm font-medium">
          {state.message}
        </p>
      ) : (
        stillWaiting && (
          <p role="status" className="mt-3 text-sm font-medium">
            Your email isn’t verified yet. Click the link in the email first,
            then try again.
          </p>
        )
      )}
    </>
  );
}
