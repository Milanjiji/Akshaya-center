import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Akshaya Center",
  description: "Professional services to help your business grow.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
