import { canResend } from "@/lib/verification";
import { VerifyEmailActions } from "./verify-email-actions";

/** Shown in place of anything that needs a verified email. */
export function VerifyEmail({ email }: { email: string }) {
  return (
    <div className="mt-6 rounded-xl bg-amber-50 p-6 text-amber-900">
      <h2 className="font-semibold">Verify your email</h2>
      <p className="mt-1 break-words">
        Click the link we sent to <strong>{email}</strong>. If you can’t find
        it, check your spam folder.
      </p>
      <VerifyEmailActions canResend={canResend()} />
    </div>
  );
}
