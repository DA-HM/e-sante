import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({ subsets: ['latin'] });

// SAFE: validate NEXT_PUBLIC_APP_URL before creating a URL object to avoid throwing during SSR
const APP_URL: URL = (() => {
  const candidate = process.env.NEXT_PUBLIC_APP_URL;
  if (!candidate) return new URL('http://localhost:3000');
  try {
    // If candidate misses protocol (e.g. "api.e-sante-niger.ne"), new URL() will throw.
    // We accept only absolute URLs here.
    return new URL(candidate);
  } catch (err) {
    // fallback to localhost to avoid breaking SSR
    // Log a warning to help debugging in server logs
    // eslint-disable-next-line no-console
    console.warn('Invalid NEXT_PUBLIC_APP_URL, falling back to http://localhost:3000', candidate);
    return new URL('http://localhost:3000');
  }
})();

export const metadata: Metadata = {
  title: {
    default: 'E-Santé Niger',
    template: '%s | E-Santé Niger',
  },
  description: 'Plateforme de gestion centralisée des dossiers médicaux au Niger',
  keywords: [
    'santé',
    'dossiers médicaux',
    'Niger',
    'e-santé',
    'télémédecine',
    'NFC',
    'prescriptions électroniques',
  ],
  authors: [{ name: 'E-Santé Niger' }],
  creator: 'E-Santé Niger',
  publisher: 'E-Santé Niger',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: APP_URL,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: '/',
    title: 'E-Santé Niger',
    description: 'Plateforme de gestion centralisée des dossiers médicaux au Niger',
    siteName: 'E-Santé Niger',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'E-Santé Niger',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'E-Santé Niger',
    description: 'Plateforme de gestion centralisée des dossiers médicaux au Niger',
    images: ['/og-image.png'],
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'mask-icon', url: '/safari-pinned-tab.svg', color: '#0ea5e9' },
    ],
  },
  manifest: '/site.webmanifest',
  other: {
    'msapplication-TileColor': '#0ea5e9',
    'theme-color': '#0ea5e9',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#0ea5e9" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="dns-prefetch" href="//api.e-sante-niger.ne" />
      </head>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
