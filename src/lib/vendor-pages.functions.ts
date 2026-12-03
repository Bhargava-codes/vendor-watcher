import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { findVendorPage } from "./vendor-pages";
import { matchProduct, severityFor, type ClassifiedItem } from "./reliability";

export interface PublicVendorChange {
  key: string;
  date: string;
  section: string;
  summary: string;
  before: string;
  changeType: string;
  severity: string;
  product: string | null;
  sourceUrl: string | null;
  impact: string;
  deadline: string | null;
  daysToImpact: number | null;
}

export interface PublicVendorChanges {
  changes: PublicVendorChange[];
  error: string | null;
}

// Public: returns only vendor-published changelog facts, never workspace data.
export const getVendorChanges = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().max(80) }).parse(d))
  .handler(async ({ data }): Promise<PublicVendorChanges> => {
    const vendor = findVendorPage(data.slug);
    if (!vendor) return { changes: [], error: null };
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const since = new Date(Date.now() - 90 * 86400000);
      const { data: rows, error } = await supabaseAdmin
        .from("changes")
        .select("id, classifier_output, entry_date, entry_url, detected_at, watches!inner(vendor, url)")
        .eq("watches.vendor", vendor.name)
        .like("watches.url", "https://%")
        .limit(500);
      if (error) {
        console.error("Vendor changes unavailable", error.message);
        return { changes: [], error: "Change history is temporarily unavailable." };
      }
      const sinceDay = since.toISOString().slice(0, 10);
      const out: PublicVendorChange[] = [];
      for (const row of rows ?? []) {
        const items = (row.classifier_output as { changes?: ClassifiedItem[] } | null)?.changes ?? [];
        items.forEach((item, i) => {
          const date = (item as ClassifiedItem & { entry_date?: string }).entry_date ?? row.entry_date ?? row.detected_at.slice(0, 10);
          if (date < sinceDay || item.change_type === "noise") return;
          const text = `${item.section ?? ""} ${item.before ?? ""} ${item.after ?? ""}`;
          out.push({
            key: `${row.id}-${i}`,
            date,
            section: item.section ?? "",
            summary: item.after ?? item.section ?? "Vendor change",
            before: item.before ?? "",
            changeType: item.change_type ?? "change",
            severity: severityFor(item),
            product: vendor.products.length ? matchProduct(text, vendor.products) : null,
            sourceUrl: item.entry_url ?? row.entry_url ?? null,
            impact: item.interpretation ?? "",
            deadline: item.deadline_date ?? null,
            daysToImpact: item.days_to_impact ?? null,
          });
        });
      }
      out.sort((a, b) => b.date.localeCompare(a.date));
      return { changes: out.slice(0, 60), error: null };
    } catch {
      return { changes: [], error: "Change history is temporarily unavailable." };
    }
  });
