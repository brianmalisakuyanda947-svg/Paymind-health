import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "PayMind Health | Hospital Finance Intelligence", description: "A finance intelligence workspace for private hospitals." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
