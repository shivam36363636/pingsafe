import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "PingSafe — Privacy-First Vehicle Communication",
  description:
    "Secure, anonymous vehicle-owner communication through QR codes. Get notified when someone needs to reach you about your vehicle — without exposing your personal information.",
  keywords: ["vehicle QR", "parking alert", "car safety", "privacy", "QR code"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={cn("antialiased min-h-screen", inter.variable, inter.className)}>
        <Providers>
          {children}
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
