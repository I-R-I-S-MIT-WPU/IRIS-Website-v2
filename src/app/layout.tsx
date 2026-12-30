import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Headline font: Hanson Bold by Finn Hanberg, Hanson Method (Creative Commons, credit required).
// Preloaded by next/font, so visitors see it without having it installed.
const hanson = localFont({
  src: "../fonts/Hanson-Bold.woff2",
  weight: "700",
  variable: "--font-hanson-bold",
});

const title = "IRIS MIT-WPU | Innovation, Research, Intelligence & Support";
const description =
  "IRIS is a student-run technical club at MIT-WPU working across robotics, AI/ML, avionics, and full-stack engineering.";

export const metadata: Metadata = {
  metadataBase: new URL("https://iris-mitwpu.vercel.app"),
  title,
  description: `${description} We ship real products, not just prototypes.`,
  keywords:
    "IRIS, MIT-WPU, robotics, AI, machine learning, avionics, full-stack, engineering, innovation, research, student club, Pune",
  authors: [{ name: "IRIS MIT-WPU" }],
  icons: { icon: "/icon.png", apple: "/icon.png" },
  openGraph: { type: "website", url: "/", title, description, images: "/logo.png" },
  twitter: { card: "summary_large_image", title, description, images: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`scroll-smooth ${hanson.variable}`} data-scroll-behavior="smooth">
      <body>
        <div
          id="iris-app-root"
          className="min-h-screen bg-black text-white selection:bg-iris-purple/30 selection:text-white relative"
        >
          {children}
        </div>
      </body>
    </html>
  );
}
