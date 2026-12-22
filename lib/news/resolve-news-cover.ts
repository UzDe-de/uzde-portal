import type { NewsItem } from "@/types/news";

const MEDICAL_SLUG = "germaniyada-tibbiyot-diplomlarini-tan-olish-2026";
const MEDICAL_COVER = "/images/news/medical-recognition-2026.webp";
const REBRAND_SLUG = "vatandoshlar-de-endi-uzde";

export function resolveNewsCover(
  item: Pick<NewsItem, "slug" | "imageUrl">,
  newsroom = false,
): string | null {
  const image = item.imageUrl?.trim();
  if (item.slug === MEDICAL_SLUG && newsroom && (!image || image === MEDICAL_COVER)) {
    return "/images/news/newsroom-medical-editorial.webp";
  }
  if (image) return image;
  if (item.slug === MEDICAL_SLUG) return MEDICAL_COVER;
  if (item.slug === REBRAND_SLUG) return "/images/news/uzde-rebranding-2026.webp";
  return null;
}
