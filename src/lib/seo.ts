export function buildMetadata({
  title,
  description,
  url,
  image,
  keywords = [],
  type = "website",
}: {
  title: string;
  description?: string;
  url?: string;
  image?: string;
  keywords?: string[];
  type?: string;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";
  const pageUrl = url ? (url.startsWith("http") ? url : `${siteUrl.replace(/\/$/, "")}${url}`) : siteUrl;
  const imageUrl = image ? (image.startsWith("http") ? image : `${siteUrl.replace(/\/$/, "")}${image}`) : `${siteUrl.replace(/\/$/, "")}/mobilelogo.png`;

  return {
    title,
    description: description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "Twinly",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      type,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    keywords,
    alternates: { canonical: pageUrl },
  };
}
import prisma from "@/lib/db";
import { Metadata } from "next";
import { getEffectiveBranding } from "@/lib/branding";

export async function getMetadataForPath(path: string, defaults?: Metadata): Promise<Metadata> {
    const override = await prisma.pageSettings.findUnique({
        where: { path }
    });

    let baseMetadata = defaults;

    if (!baseMetadata) {
        const branding = await getEffectiveBranding();
        baseMetadata = {
            title: branding.siteTitle,
            description: branding.siteDescription,
            openGraph: {
                title: branding.siteTitle,
                description: branding.siteDescription,
                images: [{ url: branding.logoUrl }],
            },
            twitter: {
                title: branding.siteTitle,
                description: branding.siteDescription,
                images: [branding.logoUrl],
            }
        };
    }

    if (!override) return baseMetadata;

    // Merge overrides with defaults
    return {
        ...baseMetadata,
        title: override.title || baseMetadata.title,
        description: override.description || baseMetadata.description,
        openGraph: {
            ...baseMetadata.openGraph,
            title: override.title || baseMetadata.openGraph?.title,
            description: override.description || baseMetadata.openGraph?.description,
            images: override.ogImage ? [{ url: override.ogImage }] : baseMetadata.openGraph?.images,
        },
        twitter: {
            ...baseMetadata.twitter,
            title: override.title || baseMetadata.twitter?.title,
            description: override.description || baseMetadata.twitter?.description,
            images: override.twitterImage ? [override.twitterImage] : baseMetadata.twitter?.images,
        }
    };
}
