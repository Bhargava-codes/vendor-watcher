import { queryOptions } from "@tanstack/react-query";
import { getVendorChanges } from "./vendor-pages.functions";

export const vendorChangesQuery = (slug: string) =>
  queryOptions({ queryKey: ["vendor-changes", slug], queryFn: () => getVendorChanges({ data: { slug } }), staleTime: 10 * 60_000 });
