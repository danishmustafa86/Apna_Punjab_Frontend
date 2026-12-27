import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import Assistant from "@/components/Assistant";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["400", "500", "600", "700", "800"] });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-nastaliq", weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "Apna Punjab — Report it. We fix it. You confirm it.",
  description:
    "Civic issue platform for Punjab: report a problem by voice, dangerous hazards go first, and a case closes only when the fix is proven on the ground.",
};

export const viewport: Viewport = {
  themeColor: "#077446",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" className={`${jakarta.variable} ${nastaliq.variable}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <LangProvider>
          {children}
          <Assistant />
        </LangProvider>
      </body>
    </html>
  );
}
