/** Stable public URL key derived from the immutable creation slug. */
export function marketPublicKey(item: { id: string; slug: string }): string {
  const base = item.slug.replace(/-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 50).replace(/-+$/g, "");
  return `${base || "market"}-${item.id}`;
}
