import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Shell from "@/components/Shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Blood Donor Hub",
    template: "%s · Blood Donor Hub",
  },
  description:
    "Find blood donors by blood group, register as a donor, post urgent blood requests, and get reminded when you are eligible to donate again. Built for students and the Blood Donation Society.",
  keywords: [
    "blood donor",
    "blood donation",
    "Faisalabad",
    "Blood Donation Society",
    "donor eligibility",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-stone-800">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
