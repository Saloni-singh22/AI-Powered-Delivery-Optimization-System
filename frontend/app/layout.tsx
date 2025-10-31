import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/navigation";


const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Walmart Delivery Optimization | AI-Powered Last Mile Delivery",
  description: "Revolutionary AI-powered micro-adaptive routing system for Walmart's last-mile delivery optimization. Real-time route optimization with Neo4j graph database.",
  keywords: ["Walmart", "delivery", "optimization", "AI", "routing", "logistics", "Neo4j"],
  authors: [{ name: "Walmart Sparkathon Team" }],
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
  openGraph: {
    title: "Walmart Delivery Optimization",
    description: "AI-Powered Last Mile Delivery System",
    type: "website",
    images: [
      {
        url: "/walmart-logo.png",
        width: 1200,
        height: 630,
        alt: "Walmart Delivery Optimization",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-gray-50">
        <div className="min-h-screen">
          <Navigation />
          {children}
        </div>
      </body>
    </html>
  );
}
