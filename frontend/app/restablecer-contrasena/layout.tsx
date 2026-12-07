import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Restablecer Contraseña",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RestablecerContrasenaLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
