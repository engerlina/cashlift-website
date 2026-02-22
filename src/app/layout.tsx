import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CashLift - Fast, Fair Short-Term Credit",
  description:
    "CashLift provides fast, fair small-amount credit loans to Australians who need short-term cash. Launching Q2 2026.",
  keywords: [
    "personal loan",
    "short-term loan",
    "small amount credit",
    "SACC",
    "Australia",
    "fast loan",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
