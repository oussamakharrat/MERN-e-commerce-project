import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { Navbar } from "@/components/Navbar";
import { StripeProvider } from "@/components/StripeProvider";
import GradientBlinds from "@/components/ui/gradient-blinds";
import ClickSpark from "@/components/ui/click-spark";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "E-Commerce Store",
  description: "Modern e-commerce platform built with Next.js and React Bits",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* Beams Background */}
        <div className="fixed inset-0 -z-10">
          <GradientBlinds
            beamWidth={2}
            beamHeight={15}
            beamNumber={12}
            lightColor="#667eea"
            speed={2}
            noiseIntensity={1.75}
            scale={0.2}
            rotation={0}
            className="w-full h-full"
          />
        </div>
        
        {/* Subtle overlay for better text readability */}
        <div className="fixed inset-0 -z-5 bg-black/20" />
        
        {/* Content */}
        <div className="relative z-10 min-h-screen pt-20">
          <ClickSpark
            sparkColor="#ffffff"
            sparkCount={6}
            sparkRadius={25}
            duration={600}
            sparkSize={8}
            easing="ease-out"
          >
            <Navbar />
            <StripeProvider>
              <main className="container mx-auto px-4 py-8">
                {children}
              </main>
            </StripeProvider>
            <Toaster position="top-right" />
          </ClickSpark>
        </div>
      </body>
    </html>
  );
}
