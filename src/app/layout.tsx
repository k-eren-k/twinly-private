import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SmoothScroll } from "@/components/shared/SmoothScroll";
import { PaddleProvider } from "@/components/PaddleProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

import { getEffectiveBranding } from "@/lib/branding";
import { BrandingProvider } from "@/components/BrandingProvider";
import { getCanonicalAppOrigin } from "@/lib/paddle-utils";


export const viewport = {
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 1.0,
  userScalable: false,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getEffectiveBranding();

  const { siteTitle, siteDescription, isMaintenance, maintenanceMsg } = settings;
  
  // Use specific SEO images if available in settings (we should add these to the schema/type)
  // For now we use the ones we have
  const ogImage = settings.logoUrl || "/mobilelogo.png"; 
  const twitterImage = settings.logoUrl || "/mobilelogo.png";

  if (isMaintenance) {
    return {
      title: "Maintenance | Twinly",
      description: maintenanceMsg || "We'll be back shortly.",
      robots: { index: false, follow: false }
    };
  }

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me"),
    alternates: {
      canonical: "/",
      languages: {
        "en-US": "/en",
        "tr-TR": "/tr",
        "fr-FR": "/fr",
      },
    },
    title: {
      template: `%s | ${siteTitle.split(" - ")[0]}`,
      default: siteTitle,
    },
    description: siteDescription,
    applicationName: "Twinly",
    category: "technology",
    keywords: [
      "Twinly", 
      "Twinly AI", 
      "AI Digital Twin", 
      "Personal AI", 
      "AI Clone", 
      "Digital Presence", 
      "AI Chatbot", 
      "Creator Economy", 
      "Automation"
    ],
    authors: [{ name: "Twinly Team", url: "https://twinly.me" }],
    creator: "Twinly",
    publisher: "Twinly",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    icons: {
      icon: settings.logoUrl 
        ? [
            { url: settings.logoUrl, type: 'image/png' },
            { url: "/favicon.ico", type: 'image/x-icon' }
          ]
        : [
            { url: "/mobilelogo.png", type: 'image/png' }
          ],
      shortcut: [settings.logoUrl || "/mobilelogo.png"],
      apple: [
        { url: settings.logoUrl || "/mobilelogo.png", sizes: "180x180", type: "image/png" },
      ],
    },
    openGraph: {
      title: siteTitle,
      description: siteDescription,
      url: "https://twinly.me",
      siteName: "Twinly",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: siteTitle,
        },
      ],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: siteDescription,
      creator: "@twinly",
      site: "@twinly",
      images: [twitterImage],
    },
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
    verification: {
      google: "google-site-verification-id", // User should update this
    },
  };
}

import { MaintenancePage } from "@/components/MaintenancePage";
import { PageStatusGuard } from "@/components/PageStatusGuard";
import { headers } from "next/headers";

import { MobileAppListener } from "@/components/MobileAppListener";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const brandingSettings = await getEffectiveBranding();
  const headersList = await headers();
  const fullUrl = headersList.get("referer") || ""; 
  const isAdminPath = headersList.get("x-admin-path") === "true"; 

  if (brandingSettings.isMaintenance && !isAdminPath) {
    return (
      <html lang="en">
        <body>
          <MaintenancePage message={brandingSettings.maintenanceMsg} />
        </body>
      </html>
    );
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#050505" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="icon" href={brandingSettings.logoUrl || "/mobilelogo.png"} />
        <link rel="shortcut icon" href={brandingSettings.logoUrl || "/mobilelogo.png"} />
        <link rel="apple-touch-icon" href={brandingSettings.logoUrl || "/mobilelogo.png"} />
      </head>
      <body
        className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable} antialiased bg-background text-foreground font-sans`}
      >
        <MobileAppListener />
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-HF6N0CYE26"
        />
        <Script id="google-analytics">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-HF6N0CYE26');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Twinly",
                "url": "https://twinly.me",
                "logo": brandingSettings.logoUrl.startsWith('http') ? brandingSettings.logoUrl : `https://twinly.me${brandingSettings.logoUrl}`,
                "description": brandingSettings.siteDescription,
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Çorum",
                  "addressRegion": "Boğazkale",
                  "addressCountry": "TR"
                },
                "contactPoint": {
                  "@type": "ContactPoint",
                  "contactType": "customer support",
                  "email": "hello@twinly.me"
                }
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "Twinly",
                "url": "https://twinly.me",
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://twinly.me/{search_term_string}",
                  "query-input": "required name=search_term_string"
                }
              }
            ])
          }}
        />
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            forcedTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <LanguageProvider>
              <BrandingProvider settings={brandingSettings}>
                <SmoothScroll>
                  <PageStatusGuard>
                    <PaddleProvider>
                      {children}
                    </PaddleProvider>
                  </PageStatusGuard>
                </SmoothScroll>
              </BrandingProvider>
            </LanguageProvider>
            <Toaster />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}


