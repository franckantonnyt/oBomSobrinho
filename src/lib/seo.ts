import type { Metadata } from "next";
import { site } from "@/content/site";

/** Full per-page metadata. Next replaces (does not merge) `openGraph` and `twitter` set in a page over the
 *  layout ones, so each page gets the complete set here. The social image comes from the page's
 *  `opengraph-image.tsx` (file convention), which Twitter/X also reads. */
export function pageMetadata({
  title,
  absoluteTitle,
  description,
  path,
}: {
  /** Page title, also used on social cards. */
  title: string;
  /** Skip the "· OBS" suffix from the layout title template. */
  absoluteTitle?: boolean;
  description: string;
  /** Route path, e.g. "/" or "/atenda". */
  path: string;
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: path,
      siteName: site.longName,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
