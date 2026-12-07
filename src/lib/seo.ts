import type { Metadata } from "next";
import { site } from "@/content/site";

/** Full per-page metadata. Next replaces (does not merge) `openGraph` and `twitter` set in a page over the
 *  layout ones, so each page gets the complete set here. The social image comes from the page's
 *  `opengraph-image.tsx` (file convention), which Twitter/X also reads. */
export function pageMetadata({
  title,
  socialTitle,
  description,
  path,
}: {
  title: Metadata["title"];
  /** Title shown on social cards (no site suffix). */
  socialTitle: string;
  description: string;
  /** Route path, e.g. "/" or "/atenda". */
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: path,
      siteName: site.longName,
      title: socialTitle,
      description,
    },
    twitter: { card: "summary_large_image", title: socialTitle, description },
  };
}
