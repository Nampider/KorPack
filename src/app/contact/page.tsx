import { ContactForm, SampleKit } from "@/components/contact";
import { SignIn } from "@/components/sign-in";
import { VerifyEmail } from "@/components/verify-email";
import { getAccount } from "@/lib/account";
import { auth0 } from "@/lib/auth0";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const account = await getAccount();
  const email = process.env.CONTACT_EMAIL?.trim();
  return (
    <section className="py-10 sm:py-14">
      <div className="page-width grid items-start gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-20">
        <div>
          {!account ? (
            <SignIn title="Contact" available={!!auth0} returnTo="/contact">
              Sign in or create an account to send us a message.
            </SignIn>
          ) : (
            <>
              <h1 className="page-title">Contact</h1>
              <p className="mt-2 break-words text-slate-600">
                Send us a private message. We’ll reply to{" "}
                {account.identity.email}.
              </p>
              {account.emailVerified ? (
                <ContactForm askCompany={!account.company} />
              ) : (
                <VerifyEmail email={account.identity.email} />
              )}
            </>
          )}
          {email && (
            <p className="mt-8 break-words text-slate-600">
              You can also email us at{" "}
              <a href={`mailto:${email}`} className="text-sky-700 underline">
                {email}
              </a>
              .
            </p>
          )}
        </div>
        <SampleKit />
      </div>
    </section>
  );
}
