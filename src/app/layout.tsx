import type { Metadata } from "next";
import "./globals.css";
import { getProducts } from "@/db";
import { getAccount } from "@/lib/account";
import { StoreProvider } from "@/state/store";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Overlays } from "@/components/overlays";
export const metadata: Metadata = {
  title: {
    default: "KorPack | Wholesale bottles, caps and pumps",
    template: "%s | KorPack",
  },
  description:
    "Explore KorPack bulk packaging, volume pricing, bottles, pumps, and closures. B2B wholesale frontend preview.",
  robots: { index: false, follow: false },
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [products, account] = await Promise.all([getProducts(), getAccount()]);
  return (
    <html lang="en">
      <body className="min-h-screen font-sans selection:bg-sky-100 selection:text-sky-900">
        <StoreProvider
          products={products}
          buyer={
            account && {
              company: account.company?.name ?? null,
              isAdmin: account.isAdmin,
            }
          }
        >
          <div className="flex min-h-screen flex-col">
            <Header />
            <main id="main-content" className="flex-grow">
              {children}
            </main>
            <Footer />
            <Overlays />
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
