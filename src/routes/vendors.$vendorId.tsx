import { createFileRoute, Link, notFound, useNavigate, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { MooringLogo } from "@/components/driftwatch/MooringLogo";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { findVendorPage } from "@/lib/vendor-pages";
import { vendorChangesQuery } from "@/lib/vendor-pages.queries";
import { loadSetup, saveSetup } from "@/lib/mooring-setup";
import { cn } from "@/lib/utils";

const SITE = "https://mooring.today";
const SEV_STYLE: Record<string, string> = {
  Critical: "bg-p0-soft text-p0",
  High: "bg-p1-soft text-p1",
  Medium: "bg-p2-soft text-p2",
  Low: "bg-p3-soft text-ink-dim",
};

export const Route = createFileRoute("/vendors/$vendorId")({
  loader: async ({ params, context }) => {
    const vendor = findVendorPage(params.vendorId);
    if (!vendor) throw notFound();
    await context.queryClient.ensureQueryData(vendorChangesQuery(vendor.slug));
    return { name: vendor.name, layer: vendor.layer };
  },
  head: ({ params, loaderData }) => {
    const url = `${SITE}/vendors/${params.vendorId}`;
    if (!loaderData) return { meta: [{ title: "Vendor changes — Mooring" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.name} changelog, breaking changes & deprecations — Mooring`;
    const description = `Every ${loaderData.name} API change from the last 90 days, sorted by severity: breaking changes, deprecations, pricing and behavior shifts for ${loaderData.layer.toLowerCase()} builders.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Vendors", item: `${SITE}/vendors` },
            { "@type": "ListItem", position: 2, name: loaderData.name, item: url },
          ],
        }),
      }],
    };
  },
  component: VendorPageView,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-lg font-medium text-ink">We don't track that vendor yet</h1>
      <Link to="/vendors" className="mt-4 inline-block text-sm text-brand">See all vendors</Link>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center text-sm text-ink-dim">{error instanceof Error ? error.message : "This page didn't load."}</div>
  ),
});

function VendorPageView() {
  const { vendorId } = Route.useParams();
  const vendor = findVendorPage(vendorId)!;
  const { data } = useSuspenseQuery(vendorChangesQuery(vendor.slug));
  const navigate = useNavigate();
  const changes = data.changes;
  const count = (sev: string) => changes.filter((c) => c.severity === sev).length;
  const breaking = changes.filter((c) => c.changeType === "breaking" || c.changeType === "deprecation").length;
  const last = changes[0]?.date;
  const byProduct = vendor.products.map((p) => ({ p, n: changes.filter((c) => c.product === p).length }));

  const monitor = () => {
    const s = loadSetup();
    saveSetup({
      ...s,
      blocks: s.blocks.includes(vendor.block) ? s.blocks : [...s.blocks, vendor.block],
      vendors: { ...s.vendors, [vendor.block]: [...new Set([...s.vendors[vendor.block], vendor.name])] },
    });
    void navigate({ to: "/auth" });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <Link to="/"><MooringLogo /></Link>
          <Link to="/auth" className="text-xs text-ink-dim hover:text-ink">Sign in</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">
        <Link to="/vendors" className="inline-flex items-center gap-1 text-xs text-ink-dim hover:text-ink"><ArrowLeft className="size-3" />All vendors</Link>
        <div className="mt-4 grid gap-4 sm:flex sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <BrandIcon name={vendor.name} className="size-10 shrink-0" />
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">{vendor.layer}</p>
              <h1 className="text-2xl font-medium tracking-tight">{vendor.name} changes & deprecations</h1>
            </div>
          </div>
          <button onClick={monitor} className="h-9 shrink-0 rounded-md bg-brand px-4 text-xs text-primary-foreground hover:bg-brand-hover">Monitor {vendor.name} in my stack</button>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
          {[["Changes · 90 days", String(changes.length)], ["Breaking / deprecations", String(breaking)], ["Critical + High", String(count("Critical") + count("High"))], ["Last change", last ?? "—"]].map(([k, v]) => (
            <div key={k} className="bg-surface p-3"><dt className="text-[11px] text-ink-dim">{k}</dt><dd className="mt-1 font-mono text-base">{v}</dd></div>
          ))}
        </dl>

        {byProduct.length > 0 && (
          <section className="mt-6">
            <h2 className="text-sm font-medium">By product</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {byProduct.map(({ p, n }) => <span key={p} className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-dim">{p} <span className="font-mono text-ink">{n}</span></span>)}
            </div>
          </section>
        )}

        <section className="mt-8">
          <h2 className="text-sm font-medium">Last 90 days</h2>
          {data.error && <p className="mt-3 text-xs text-ink-dim">{data.error}</p>}
          {!data.error && changes.length === 0 && (
            <div className="mt-3 rounded-lg border border-dashed border-line bg-surface p-5 text-xs text-ink-dim">
              We're adding {vendor.name}'s history now. Add it to your stack and Mooring will flag new changes the moment they land.
            </div>
          )}
          <ol className="mt-3 space-y-2">
            {changes.map((c) => (
              <li key={c.key} className="rounded-lg border border-line bg-surface p-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className={cn("rounded-full px-2 py-0.5 font-medium", SEV_STYLE[c.severity])}>{c.severity}</span>
                  <span className="font-mono text-ink-faint">{c.date}</span>
                  <span className="font-mono text-ink-dim">{c.changeType.replace(/_/g, " ")}</span>
                  {c.product && <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-brand">{c.product}</span>}
                  {c.section && <span className="text-ink-dim">{c.section}</span>}
                </div>
                <p className="mt-1.5 text-sm text-ink">{c.summary}</p>
                {c.before && <p className="mt-1 text-xs text-ink-dim"><span className="font-mono text-ink-faint">was</span> {c.before}</p>}
                {c.sourceUrl && <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-brand">Vendor source <ExternalLink className="size-3" /></a>}
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
