import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Web3Providers from "@/components/Web3Providers";
import "@coinbase/onchainkit/styles.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const frameMetadata = {
  version: "1",
  imageUrl: "https://gm-streak.vercel.app/og-image.png",
  button: {
    title: "GM Streak",
    action: {
      type: "launch_frame",
      url: "https://gm-streak.vercel.app/",
    },
  },
};

export const metadata: Metadata = {
  title: "GM Streak — Daily Check-in Mini App on Base",
  description: "Keep up your GM Streak daily on Base. Sponsored gasless check-ins via Coinbase Paymaster.",
  icons: {
    icon: "/icon.png",
  },
  other: {
    "fc:miniapp": JSON.stringify(frameMetadata),
    "fc:frame": JSON.stringify(frameMetadata),
    "base:app_id": "6a1c8fb8ac7b22973145d00b",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      
      <body className="min-h-full flex flex-col bg-[#0b0c15] text-white">
        <Web3Providers>{children}</Web3Providers>
      </body>
    </html>
  );
}

