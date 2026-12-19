import type { Metadata } from "next";
import { PropsWithChildren } from "react";

import "./globals.css";
import { Toaster } from "@/shared/ui/toast";

export const metadata: Metadata = {
  title: "گت استارز | خرید سریع و مستقیم استارز تلگرام",
  description:
    "خرید آنی استارز تلگرام بدون نیاز به رمز عبور و تنها با آیدی تلگرام، با نرخ لحظه‌ای دلار و تحویل خودکار.",
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="icon" href="/logo.svg" />
      </head>
      <body>
        <main>{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
