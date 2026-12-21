// Local editorial assets; catalogue order and localized content come from the Services page.
const images: Readonly<Partial<Record<string, string>>> = {
  web: "/images/services/hero-v2/web.webp",
  it: "/images/services/hero-v2/it-digital-support.webp",
  career: "/images/services/hero-v2/career-applications.webp",
  education: "/images/services/hero-v2/education.webp",
};

export function getServiceCategoryImage(id: string): string {
  const image = images[id];
  if (!image) throw new Error(`Missing Services hero image: ${id}`);
  return image;
}
