import type { Account as BuyerAccount } from "@/lib/account";
import type { CompanyStatus } from "@/lib/company";
import { CompanyForm } from "./company-form";
import { SignIn } from "./sign-in";
import { VerifyEmail } from "./verify-email";

const statusText: Record<CompanyStatus, string> = {
  pending: "We’re reviewing your company.",
  approved: "Your company is approved.",
  rejected: "We couldn’t approve your company. Please contact us.",
};

export function Account({
  account,
  signInAvailable,
}: {
  account: BuyerAccount | null;
  signInAvailable: boolean;
}) {
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <div className="mx-auto max-w-md">
          {account ? <SignedIn account={account} /> : null}
          {!account && (
            <SignIn
              title="Your account"
              available={signInAvailable}
              returnTo="/account"
            >
              Sign in, or create an account for your company. You can browse
              items and prices without one.
            </SignIn>
          )}
        </div>
      </div>
    </section>
  );
}

function SignedIn({ account }: { account: BuyerAccount }) {
  const { identity, company, emailVerified } = account;
  return (
    <>
      <h1 className="page-title">
        {company ? "Account" : "Tell us about your company"}
      </h1>
      <p className="mt-2 break-all text-slate-600">
        Signed in as {identity.email}
      </p>
      {!emailVerified && <VerifyEmail email={identity.email} />}
      {company ? (
        <>
          <p role="status" className="mt-6 font-semibold">
            {statusText[company.status]}
          </p>
          <dl className="mt-6 space-y-4">
            {[
              ["Company", company.name],
              ["Phone", company.phone],
              ["Delivery address", company.deliveryAddress],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="font-medium break-words whitespace-pre-line">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <CompanyForm />
      )}
      <a className="secondary-button mt-8" href="/auth/logout">
        Sign out
      </a>
    </>
  );
}
