"use client";
import "./globals.css";
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <title>Something went wrong | KorPack</title>
        <main className="page-width py-14">
          <h1 className="page-title">We couldn’t load this page</h1>
          <p className="mt-2 text-slate-600">
            Something went wrong on our side. Please try again in a moment.
          </p>
          <button className="primary-button mt-6" onClick={() => retry()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
