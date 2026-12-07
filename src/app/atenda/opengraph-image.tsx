import { seo } from "@/content/seo";
import { ogContentType, ogSize, renderOgImage } from "@/lib/ogImage";

export const alt = seo.atenda.og.alt;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage(seo.atenda.og, 84);
}
