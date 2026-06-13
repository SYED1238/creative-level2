import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veloce | Scroll-Controlled Cinematic Experience",
  description: "A premium, Apple-style scroll narrative video experience featuring smooth inertial scrolling and luxury automotive aesthetics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="lenis">
      <body>{children}</body>
    </html>
  );
}
