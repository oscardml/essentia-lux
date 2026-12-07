import { Urbanist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import Navbar from "@/components/navbar";
import Header from "@/components/header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import { CartProvider } from "@/lib/cart-context";
import { AuthProvider } from "@/lib/auth-context";
import type { Metadata } from "next";

const urbanist = Urbanist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-urbanist",
  fallback: [
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Roboto",
    "sans-serif",
  ],
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.essluxam.com"),
  
  title: {
    default: "Essentia Lux - Medicina Estética en Santander | Tratamientos Faciales y Corporales",
    template: "%s | Essentia Lux"
  },
  description: "Medicina estética en Santander (Unidad U.48 en Centro Médico Lealtad) por la Dra. Diana Catalina Tenjo Marroquín. Tratamientos faciales, corporales y capilares: armonización facial, corrector de arrugas, mesoterapia, peeling y dermocosmética.",
  keywords: [
    "medicina estética Santander",
    "tratamientos faciales",
    "corrector de arrugas",
    "armonización facial",
    "mesoterapia",
    "peeling químico",
    "rejuvenecimiento facial",
    "carboxiterapia",
    "hilos tensores",
    "tratamientos corporales",
    "remodelación corporal",
    "cavitación",
    "radiofrecuencia",
    "criolipólisis",
    "mesoterapia capilar",
    "consulta medicina estética Santander",
    "Centro Médico Lealtad Santander"
  ],
  authors: [{ name: "DIANA CATALINA TENJO MARROQUIN - Essentia Lux Aesthetic Medicine" }],
  creator: "DIANA CATALINA TENJO MARROQUIN",
  publisher: "DIANA CATALINA TENJO MARROQUIN",
  
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  
  icons: {
    icon: [
      { url: "/icono.png" },
      { url: "/icono.png", sizes: "32x32", type: "image/png" },
      { url: "/icono.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icono.png",
    apple: [
      { url: "/icono.png" },
      { url: "/icono.png", sizes: "180x180", type: "image/png" },
    ],
  },
  
  manifest: "/manifest.json",
  
  openGraph: {
    title: "Essentia Lux - Medicina Estética en Santander",
    description: "Medicina estética en Santander (Unidad U.48 · Centro Médico Lealtad). Tratamientos faciales, corporales, capilares y tienda dermocosmética.",
    url: "https://www.essluxam.com",
    siteName: "Essentia Lux",
    images: [
      {
        url: "/Logo-essentia-lux.jpeg",
        width: 1200,
        height: 630,
        alt: "Essentia Lux Aesthetic Medicine - Santander",
      },
    ],
    locale: "es_ES",
    type: "website",
  },
  
  twitter: {
    card: "summary_large_image",
    title: "Essentia Lux - Medicina Estética en Santander",
    description: "Medicina estética en Santander (Unidad U.48 · Centro Médico Lealtad). Tratamientos faciales, corporales y capilares tras valoración clínica.",
    images: ["/Logo-essentia-lux.jpeg"],
  },
  
  verification: {
    google: [
      "_CXIy8zuF_026lUoLOSQLHqeYsmH0pw47Ox2IiQZ1LI",
      "_CXIy8zuF_026lUoLOSQLHqeY6Lnfx29oUE5P8s4LZ8",
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className="transition-colors duration-300"
    >
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover"
        />
        <meta name="format-detection" content="telephone=no" />
        <meta name="color-scheme" content="light" />
        <meta name="theme-color" content="#DCAB71" />
        
        <meta name="geo.region" content="ES-CB" />
        <meta name="geo.placename" content="Santander, Cantabria" />
        <meta name="geo.position" content="43.4623;-3.8099" />
        <meta name="ICBM" content="43.4623, -3.8099" />
        
        <meta name="contact" content="info@essluxam.com" />
        <meta name="author" content="DIANA CATALINA TENJO MARROQUIN" />
        
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "MedicalBusiness",
              "@id": "https://www.essluxam.com",
              "name": "Essentia Lux Aesthetic Medicine",
              "legalName": "DIANA CATALINA TENJO MARROQUIN",
              "taxID": "60405779M",
              "identifier": "Registro Sanitario 06/2025/04211 · Centro Médico Lealtad · Unidad U.48",
              "description": "Actividad médico-estética de la Dra. Diana Catalina Tenjo Marroquín (Unidad U.48) en Centro Médico Lealtad, Santander, y tienda dermocosmética.",
              "url": "https://www.essluxam.com",
              "telephone": "+34691589789",
              "priceRange": "€€",
              "image": "https://www.essluxam.com/Logo-essentia-lux.jpeg",
              "logo": "https://www.essluxam.com/icono.png",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "C. Lealtad, 12, Esc. A, 1º Izda (Centro Médico Lealtad)",
                "addressLocality": "Santander",
                "addressRegion": "Cantabria",
                "postalCode": "39002",
                "addressCountry": "ES"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": "43.4623",
                "longitude": "-3.8099"
              },
              "openingHoursSpecification": [
                {
                  "@type": "OpeningHoursSpecification",
                  "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  "opens": "10:00",
                  "closes": "19:30"
                }
              ],
              "sameAs": [
                "https://www.instagram.com/essentialux_am",
                "https://linkedin.com/in/dracatalinatenjo",
                "https://www.doctoralia.es/perfil/catalina-tenjo",
                "https://www.doctoralia.es/clinicas/essentia-lux-aesthetic-medicine"
              ],
              "medicalSpecialty": "Dermatology",
              "knowsAbout": ["Medicina Estética (U.48)", "Dermocosmética"],
              "availableService": [
                {
                  "@type": "MedicalProcedure",
                  "name": "Tratamientos Faciales",
                  "description": "Armonización facial, corrector de arrugas de expresión, mesoterapia, peeling químico"
                },
                {
                  "@type": "MedicalProcedure",
                  "name": "Tratamientos Corporales",
                  "description": "Cavitación, radiofrecuencia, criolipólisis, mesoterapia corporal"
                },
                {
                  "@type": "MedicalProcedure",
                  "name": "Tratamientos Capilares",
                  "description": "Mesoterapia capilar, bioestimulación autóloga"
                }
              ]
            })
          }}
        />
      </head>

      <body
        className={`
          ${urbanist.variable}
          font-urbanist
          antialiased
          transition-colors
          overflow-x-hidden
          text-gray-900
          bg-white
          min-h-screen
        `}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange={false}
          storageKey="essentia-theme"
        >
          <AuthProvider>
          <CartProvider>
            <Header />
            <Navbar />
            <main
              className="
                min-h-screen
                pt-[168px] md:pt-[142px] lg:pt-[160px] xl:pt-[178px]
                px-3 sm:px-4 md:px-6 lg:px-8
                pb-24
              "
            >
              <div className="w-full max-w-7xl mx-auto">{children}</div>
            </main>
            <Footer />
            <CookieConsent />
          </CartProvider>
          </AuthProvider>
        </ThemeProvider>
        
      </body>
    </html>
  );
}
