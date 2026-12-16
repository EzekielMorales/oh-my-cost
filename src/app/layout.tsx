import type { Metadata } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Thai } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ibmPlexThai = IBM_Plex_Sans_Thai({
  variable: "--font-ibm-plex-sans-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Oh My Cost — จัดการสลิปและรายรับ-รายจ่าย",
  description:
    "ผู้ช่วยอ่านสลิปโอนเงินด้วย AI แยกเงินฝากคุณกับรายจ่ายเพื่อน ใช้งานง่ายบนมือถือและเชื่อมต่อ LINE",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${geistSans.variable} ${geistMono.variable} ${ibmPlexThai.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-zinc-900 selection:bg-sky-200 selection:text-zinc-900">
        {children}
      </body>
    </html>
  );
}
