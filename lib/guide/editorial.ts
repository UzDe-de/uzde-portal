export const GUIDE_BODY_LIMIT = 200_000;
export const GUIDE_IMAGE_ENDPOINT = "/api/admin/guide/image";

export function isGuideImagePath(value: string): boolean {
  return /^\/api\/guide\/images\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.webp$/.test(value);
}
export function isGuideLink(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
