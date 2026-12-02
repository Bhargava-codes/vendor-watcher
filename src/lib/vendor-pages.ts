// Public vendor page catalog, derived from the onboarding vendor registry.
import { BLOCKS, PRODUCTS, VENDORS, type BlockId } from "./mooring-setup";

export type VendorPage = { slug: string; name: string; block: BlockId; layer: string; products: string[] };

export const vendorSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const VENDOR_PAGES: VendorPage[] = BLOCKS.flatMap((b) =>
  VENDORS[b.id].map((v) => ({ slug: vendorSlug(v.name), name: v.name, block: b.id, layer: b.title, products: PRODUCTS[v.name] ?? [] })),
);

export const findVendorPage = (slug: string) => VENDOR_PAGES.find((v) => v.slug === slug);
