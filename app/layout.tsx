import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: {
    default: "Mary Nails | Манікюр та догляд за нігтями",
    template: "%s | Mary Nails",
  },
  description:
    "Професійний манікюр, педикюр, покриття гель-лаком, укріплення та сучасний дизайн нігтів у Mary Nails.",
  keywords: [
    "Mary Nails",
    "манікюр",
    "педикюр",
    "покриття гель-лаком",
    "укріплення нігтів",
    "дизайн нігтів",
    "майстер манікюру",
    "mary_.nails_studio",
  ],
  openGraph: {
    title: "Mary Nails | Манікюр та догляд за нігтями",
    description:
      "Манікюр, педикюр, покриття, укріплення та сучасний дизайн нігтів.",
    type: "website",
    locale: "uk_UA",
    siteName: "Mary Nails",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uk"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}