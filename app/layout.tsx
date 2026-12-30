import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { AssistantChatWidget } from "@/components/assistant/chat-widget";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "EcoSync — Smart Waste Collection & Recycling",
    template: "%s | EcoSync",
  },
  description:
    "EcoSync helps households and businesses schedule waste collection, track pickups, pay securely, and follow their waste through sorting and recycling.",
  keywords: [
    "waste collection",
    "recycling",
    "waste management",
    "EcoSync",
    "smart waste platform",
  ],
  applicationName: "EcoSync",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7fbf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1713" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <ThemeProvider>
          {children}
          <Toaster position="top-right" closeButton />
          <AssistantChatWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
