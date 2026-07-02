import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AlgoMentor — Know what you actually know",
  description:
    "AlgoMentor tracks concept-level DSA mastery instead of raw solve count, and tells you exactly what to study next.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen bg-paper text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
