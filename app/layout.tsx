import type { Metadata } from "next";
import "./globals.css";
import LenisProvider from "./components/LenisProvider";

export const metadata: Metadata = {
  title: "DTech Products — Corrosive Fluid Transfer Solutions",
  description:
    "End-to-end fluoropolymer manufacturer. PTFE, PFA, FEP & PVDF lined valves, pipes and fittings for chemical, pharma, oil & gas, and water treatment industries.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-white text-[#1b1b1b] antialiased relative">
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
