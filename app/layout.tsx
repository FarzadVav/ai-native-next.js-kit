import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { PropsWithChildren } from "react";

import "./globals.css";
import { Toaster } from "@/shared/ui/toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "AI-Native Next.js Kit",
  description: "AI-Native Next.js Kit",
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <main>{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
