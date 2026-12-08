import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/state/store";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Overlays } from "@/components/overlays";
export const metadata: Metadata = {
  title: {
    default: "KorPack | Wholesale Bottles, Caps & Packaging",
    template: "%s | KorPack",
  },
  description:
    "Explore KorPack bulk packaging, volume pricing, bottles, pumps, and closures. B2B wholesale frontend preview.",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans selection:bg-sky-100 selection:text-sky-900">
        <StoreProvider>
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
