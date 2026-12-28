import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { WelcomePopup } from "@/components/WelcomePopup";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-serif",
});

const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Zaheed Perfumes | Fragrance That Defines You",
  description:
    "Arabian inspired luxury perfumes, oudhs, and signature Gift Hampers crafted in Jogeshwari East, Mumbai.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:px-4 focus:py-2 focus:text-xs focus:font-semibold"
          style={{ background: "var(--gold)", color: "var(--btn-text)" }}
        >
          Skip to main content
        </a>
        <Providers>
          <StoreHeader />
          <main id="main-content" className="min-h-[75vh]">{children}</main>
          <StoreFooter />
          <WhatsAppFloat />
          <WelcomePopup />
        </Providers>
      </body>
    </html>
  );
}
