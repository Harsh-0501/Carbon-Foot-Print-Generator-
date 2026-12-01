import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "EcoTrack - Carbon Footprint Tracker",
  description: "Log daily activities, calculate CO2e emissions, and set carbon reduction goals.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans h-full bg-[#0B0F19] text-[#E2E8F0] antialiased flex flex-col`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
