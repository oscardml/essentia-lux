import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Crear Cuenta",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegistroLayout({ children }: { children: ReactNode }) {
  return children;
}
