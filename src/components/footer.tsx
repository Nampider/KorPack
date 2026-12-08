"use client";
import { useRouter } from "next/navigation";
export function Footer() {
  const router = useRouter();
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto">
      <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-12 py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold text-white">
                Kor<span className="text-sky-400">Pack</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-900 text-sky-300">
                WHOLESALE
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Direct B2B wholesale packaging platform supplying PET/HDPE
              bottles, lotion pumps, fine-mist sprayers, and closures to global
              retail chains and beauty brands.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Packaging Categories
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  onClick={() =>
                    router.push(
                      "/catalog?category=" + encodeURIComponent("Bottles"),
                    )
                  }
                  className="hover:text-sky-400"
                >
                  PET &amp; HDPE Wholesale Bottles
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    router.push(
                      "/catalog?category=" +
                        encodeURIComponent("Caps & Closures"),
                    )
                  }
                  className="hover:text-sky-400"
                >
                  Flip-Top &amp; Disc Caps (24/410, 28/410)
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    router.push(
                      "/catalog?category=" +
                        encodeURIComponent("Pumps & Sprayers"),
                    )
                  }
                  className="hover:text-sky-400"
                >
                  Cosmetic Lotion Pumps &amp; Sprayers
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    router.push(
                      "/catalog?category=" +
                        encodeURIComponent("Cosmetic Jars"),
                    )
                  }
                  className="hover:text-sky-400"
                >
                  Double-Wall Cream Jars
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Buyer Portal
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  onClick={() => router.push("/orders")}
                  className="hover:text-sky-400"
                >
                  Order Again (Past POs)
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push("/account")}
                  className="hover:text-sky-400"
                >
                  Corporate Sign In / Net-30 Terms
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push("/contact")}
                  className="hover:text-sky-400"
                >
                  Request 48-Hr Sample Kit
                </button>
              </li>
              <li>
                <button
                  onClick={() => router.push("/contact")}
                  className="hover:text-sky-400"
                >
                  Custom Mold &amp; Silk-Screen Inquiry
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Quality &amp; Compliance
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              ISO 9001:2015 Certified Manufacturing • FDA 21 CFR Food &amp;
              Cosmetic Contact Compliant • 100% Recyclable PCR Resin Options
              Available.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>
            © 2026 KorPack Global Packaging Corp. All rights reserved.
          </span>
          <span>Built for Enterprise Bulk Sourcing</span>
        </div>
      </div>
    </footer>
  );
}
