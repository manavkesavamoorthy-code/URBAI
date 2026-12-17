
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "URBAI | Urban Intelligence",
  description:
    "AI-powered civic grievance intelligence platform.",
  applicationName: "URBAI",
  keywords: [
    "URBAI",
    "Urban Intelligence",
    "Civic Grievance",
    "AI",
    "Smart City",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#183B35] antialiased">
        {children}
      </body>
    </html>
  );
}
