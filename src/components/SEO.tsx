"use client";

import { useEffect } from "react";

type SEOProps = {
  title: string;
  description?: string;
  url?: string;
  image?: string;
  keywords?: string[];
};

export function SEO({ title, description, url, image, keywords = [] }: SEOProps) {
  useEffect(() => {
    if (title) document.title = title;

    const setMeta = (name: string, content?: string) => {
      if (!content) return;
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const setProp = (prop: string, content?: string) => {
      if (!content) return;
      let el = document.querySelector(`meta[property="${prop}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", prop);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta("description", description || "");
    if (keywords.length) setMeta("keywords", keywords.join(", "));

    // OpenGraph
    setProp("og:title", title);
    if (description) setProp("og:description", description);
    if (url) setProp("og:url", url);
    if (image) setProp("og:image", image);

    // Twitter
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", title);
    if (description) setMeta("twitter:description", description);
    if (image) setMeta("twitter:image", image);

    // canonical link
    if (url) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", url);
    }

    // JSON-LD: simple BreadcrumbList + WebPage
    const ld = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      url: url || window.location.href,
      description: description || undefined,
    } as any;

    const breadcrumb = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: window.location.origin,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: title,
          item: url || window.location.href,
        },
      ],
    };

    const scriptId = "__seo_jsonld";
    let existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = scriptId;
    script.text = JSON.stringify([ld, breadcrumb]);
    document.head.appendChild(script);

    return () => {
      // cleanup if unmounted
    };
  }, [title, description, url, image, keywords]);

  return null;
}

export default SEO;
