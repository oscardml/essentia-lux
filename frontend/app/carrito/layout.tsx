import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Carrito de Compra",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CarritoLayout({ children }: { children: ReactNode }) {
  return children;
}
