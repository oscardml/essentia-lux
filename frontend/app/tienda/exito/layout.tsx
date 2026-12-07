import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Confirmación de Compra",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TiendaExitoLayout({ children }: { children: ReactNode }) {
  return children;
}
