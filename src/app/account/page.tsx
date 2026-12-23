import { Account } from "@/components/account";
import { getAccount } from "@/lib/account";
import { auth0 } from "@/lib/auth0";
export const metadata = { title: "Account" };
export default async function AccountPage() {
  return <Account account={await getAccount()} signInAvailable={!!auth0} />;
}
