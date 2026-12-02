import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PropertySphere",
  description: "Property listings and rental lifecycle management"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
