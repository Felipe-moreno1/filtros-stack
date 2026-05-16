import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Menús Digitales",
  description: "Plataforma multi-tenant de menús digitales para restaurantes",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
