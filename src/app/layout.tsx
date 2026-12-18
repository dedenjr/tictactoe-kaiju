import type { Metadata, Viewport } from "next";
import { Press_Start_2P, Silkscreen } from "next/font/google";
import "./globals.css";

const pressStart2P = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-arcade",
  display: "swap",
});

const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KAIJU CRISIS — Retro 3D Arcade Tic-Tac-Toe",
  description:
    "Two giant monsters battle to conquer a miniature coastal city in this late-1990s retro 3D arcade Tic-Tac-Toe showdown built with Next.js and React Three Fiber.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#080D28",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${pressStart2P.variable} ${silkscreen.variable}`}
    >
      <body className="m-0 h-dvh w-screen overflow-hidden bg-[#080D28] p-0 text-[#FFF4D6] antialiased">
        {children}
      </body>
    </html>
  );
}
