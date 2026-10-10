import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getHeaderUser } from "@/lib/header-user";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  title: {
    default: "Salah Auto Parts",
    template: "%s | Salah Auto Parts",
  },
  description:
    "Quality auto parts and fluids. Pick the part, check if it fits, and we'll arrange payment and delivery with you directly.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getHeaderUser();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
       <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Header user={user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
