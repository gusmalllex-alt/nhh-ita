import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "MOPH ITA : โรงพยาบาลหนองหาน",
  description: "ระบบประเมินคุณธรรมและความโปร่งใส (ITA) โรงพยาบาลหนองหาน",
  icons: {
    icon: "https://img1.pic.in.th/images/nhh.png",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const proxyUrl = process.env.NEXT_PUBLIC_PROVIDER_PROXY_URL || '';
  let proxyOrigin = '';
  try {
    if (proxyUrl) proxyOrigin = new URL(proxyUrl).origin;
  } catch {
    proxyOrigin = '';
  }

  const connectSrc = [
    "'self'",
    'https://script.google.com',
    'https://script.googleusercontent.com',
    proxyOrigin,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta
          httpEquiv="Content-Security-Policy"
          content={`default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' https: data: blob:; connect-src ${connectSrc}; object-src 'none'; base-uri 'self'; form-action 'self';`}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex flex-col min-h-screen font-prompt overflow-x-hidden" style={{ background: 'var(--bg)', color: 'var(--text)' }} suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
