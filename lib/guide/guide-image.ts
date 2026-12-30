import "server-only";
import { randomUUID } from "node:crypto";
import { putMarketImageObject } from "@/lib/market/market-r2";
export async function storeGuideImage(bytes: Buffer) {
  const name = `${randomUUID()}.webp`;
  await putMarketImageObject(`guide/images/${name}`, "image/webp", bytes);
  return `/api/guide/images/${name}`;
}
