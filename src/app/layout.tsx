import type { Metadata, Viewport } from "next";
import { Anton, Space_Grotesk } from "next/font/google";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PROJECT SYMBIOTE — Kzl-7 Containment Lab",
  description:
    "A sentient web experience: a GLSL-born symbiote that hunts your cursor, mutates with your scroll, talks back through a containment terminal and feeds on bass. Specimen files inside: AI, ML, Cyber.",
  keywords: [
    "Venom",
    "WebGL",
    "Three.js",
    "GLSL",
    "GSAP",
    "ScrollTrigger",
    "AI",
    "Machine Learning",
    "Cybersecurity",
    "interactive experience",
  ],
  authors: [{ name: "Kzl-7 Labs" }],
  openGraph: {
    title: "PROJECT SYMBIOTE — Kzl-7 Containment Lab",
    description:
      "The specimen is awake. Scroll to bond. Talk to it. Feed it bass.",
    siteName: "Project Symbiote",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#030304",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${anton.variable} ${spaceGrotesk.variable} antialiased bg-[#030304] text-[#f4f4f2]`}>
        {children}
      </body>
    </html>
  );
}
