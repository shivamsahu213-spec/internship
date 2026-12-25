import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { DemoStoreProvider } from "@/lib/demo-store";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CynoStack Campus — Learn. Build. Experience.",
    template: "%s | CynoStack Campus",
  },
  description:
    "Bridge the gap between academic learning and real-world industry experience through six-month industrial training and supervised live-project internships.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-slate-50 text-slate-900 min-h-screen">
        <DemoStoreProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </DemoStoreProvider>
      </body>
    </html>
  );
}
