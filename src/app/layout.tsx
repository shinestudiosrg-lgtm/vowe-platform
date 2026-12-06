import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vowé — Digital Invitation",
  description: "Undangan digital elegan untuk setiap kisah cinta."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
