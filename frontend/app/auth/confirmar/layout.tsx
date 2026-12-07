import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Confirmar Acceso",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ConfirmarAccesoLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
