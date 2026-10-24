import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ZENITH — AI-Powered Software Architecture & Blueprint Platform",
  description: "Transform natural-language software concepts into multi-layered software blueprints: requirements, system architecture, database design & ERD, REST APIs, cloud costs, STRIDE security, and DevOps containerization. Group G-32, Panipat Institute of Engineering & Technology.",
  keywords: [
    "AI software engineering",
    "software architecture",
    "generating blueprints",
    "database design",
    "ER diagram",
    "API playground",
    "cloud cost estimation",
    "threat modeling",
    "STRIDE",
    "DevOps",
    "PIET"
  ]
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body
        className="min-h-full flex flex-col"
        style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
      >
        {children}
      </body>
    </html>
  );
}
