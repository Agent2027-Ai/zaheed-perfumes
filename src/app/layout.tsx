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
        <Providers>
          <StoreHeader />
          <main className="min-h-[75vh]">{children}</main>
          <StoreFooter />
          <WhatsAppFloat />
          <WelcomePopup />
        </Providers>
      </body>
    </html>
  );
}
