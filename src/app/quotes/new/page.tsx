import { CompanyForm } from "@/components/company-form";
import { QuoteForm } from "@/components/quote-form";
import { SignIn } from "@/components/sign-in";
import { VerifyEmail } from "@/components/verify-email";
import { getAccount, type Account } from "@/lib/account";
import { auth0 } from "@/lib/auth0";

export const metadata = { title: "Request a quote" };

function Step({ account }: { account: Account }) {
  const { company, emailVerified } = account;
  if (!company)
    return (
      <>
        <h1 className="page-title">Tell us about your company</h1>
        <p className="mt-2 text-slate-600">
          We only ask once. Your order is saved.
        </p>
        <CompanyForm />
      </>
    );
  return (
    <>
      <h1 className="page-title">Request a quote</h1>
      {!emailVerified ? (
        <VerifyEmail email={account.identity.email} />
      ) : company.status === "rejected" ? (
        <p className="mt-4 text-slate-600">
          We couldn’t approve your company. Please contact us.
        </p>
      ) : (
        <QuoteForm address={company.deliveryAddress} />
      )}
    </>
  );
}

export default async function NewQuotePage() {
  const account = await getAccount();
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width">
        <div className="mx-auto max-w-xl">
          {account ? (
            <Step account={account} />
          ) : (
            <SignIn
              title="Request a quote"
              available={!!auth0}
              returnTo="/quotes/new"
            >
              Sign in or create an account so we can send you a price. Your
              order will still be here.
            </SignIn>
          )}
        </div>
      </div>
    </section>
  );
}
