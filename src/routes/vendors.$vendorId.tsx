import { createFileRoute, Link, notFound, useNavigate, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ChevronDown, Lock, Search } from "lucide-react";
import { MooringLogo } from "@/components/driftwatch/MooringLogo";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { findVendorPage } from "@/lib/vendor-pages";
import { vendorChangesQuery } from "@/lib/vendor-pages.queries";
import { loadSetup, saveSetup } from "@/lib/mooring-setup";
import { cn } from "@/lib/utils";

const SITE = "https://mooring.today";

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

type Tab = "all" | "deprecation" | "behaviour" | "pricing" | "capability" | "fix";
const TABS: [Tab, string][] = [["all", "All"], ["deprecation", "Deprecation"], ["behaviour", "Behaviour change"], ["pricing", "Pricing"], ["capability", "New capability"], ["fix", "Fix"]];
function tabOf(t: string): Tab {
  if (t === "breaking" || t === "deprecation") return "deprecation";
  if (t === "behaviour_change") return "behaviour";
  if (t === "pricing") return "pricing";
  if (t === "new_capability" || t === "availability") return "capability";
  return "fix";
}
const TYPE_LABEL: Record<string, string> = { breaking: "BREAKING", deprecation: "DEPRECATION", behaviour_change: "BEHAVIOUR CHANGE", pricing: "PRICING", new_capability: "NEW CAPABILITY", availability: "NEW CAPABILITY" };
const typeLabel = (t: string) => TYPE_LABEL[t] ?? "FIX";
const SEV_PILL: Record<string, string> = {
  Critical: "border-p0/20 bg-p0-soft text-p0",
  High: "border-p1/20 bg-p1-soft text-p1",
  Medium: "border-brand/20 bg-brand-soft text-brand",
  Low: "border-line bg-canvas text-ink-dim",
};
const sevLabel = (s: string) => (s === "Critical" ? "Breaking" : s);
const fmtDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const fmtShort = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const daysLeft = (d: string) => Math.ceil((Date.parse(`${d}T00:00:00Z`) - Date.now()) / 86400000);
const PAGE = 20;

function SevPill({ sev }: { sev: string }) {
  return (
    <span className={cn("inline-flex h-5 items-center gap-1 rounded-full border px-2 text-[11px] font-medium", SEV_PILL[sev])}>
      {(sev === "Critical" || sev === "High") && <span className="size-1.5 rounded-full bg-current" />}
      {sevLabel(sev)}
    </span>
  );
}
const Eyebrow = ({ children }: { children: React.ReactNode }) => <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-faint">{children}</span>;
const ProductTag = ({ p }: { p: string }) => <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-line px-2 text-[10px] text-ink-dim">{p}</span>;

function VendorPageView() {
  const { vendorId } = Route.useParams();
  const vendor = findVendorPage(vendorId)!;
  const { data } = useSuspenseQuery(vendorChangesQuery(vendor.slug));
  const navigate = useNavigate();
  const changes = data.changes;
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [product, setProduct] = useState("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<Set<string>>(() => new Set(changes[0] ? [changes[0].key] : []));

  const tabCount = useMemo(() => {
    const m: Record<Tab, number> = { all: changes.length, deprecation: 0, behaviour: 0, pricing: 0, capability: 0, fix: 0 };
    for (const c of changes) m[tabOf(c.changeType)]++;
    return m;
  }, [changes]);
  const risky = changes.filter((c) => c.severity === "Critical" || c.severity === "High").slice(0, 3);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = changes.filter((c) => (tab === "all" || tabOf(c.changeType) === tab) && (product === "all" || c.product === product) && (!needle || `${c.summary} ${c.section} ${c.before} ${c.impact}`.toLowerCase().includes(needle)));
    return sort === "oldest" ? [...list].reverse() : list;
  }, [changes, tab, q, product, sort]);
  const groups = useMemo(() => {
    const out: { date: string; items: typeof filtered }[] = [];
    for (const c of filtered.slice(0, shown)) {
      const g = out[out.length - 1];
      if (g?.date === c.date) g.items.push(c); else out.push({ date: c.date, items: [c] });
    }
    return out;
  }, [filtered, shown]);
  const lastDays = changes[0] ? Math.max(0, Math.round((Date.now() - Date.parse(`${changes[0].date}T00:00:00Z`)) / 86400000)) : null;

  const monitor = () => {
    const s = loadSetup();
    saveSetup({
      ...s,
      blocks: s.blocks.includes(vendor.block) ? s.blocks : [...s.blocks, vendor.block],
      vendors: { ...s.vendors, [vendor.block]: [...new Set([...s.vendors[vendor.block], vendor.name])] },
    });
    void navigate({ to: "/auth" });
  };
  const toggle = (k: string) => setOpen((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const metric = (label: string, n: number, body: string) => (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3"><h3 className="pt-2 text-[13px] font-medium text-ink">{label}</h3><span className="text-2xl leading-none text-ink">{n}</span></div>
      <p className="mt-2 text-xs leading-relaxed text-ink-dim">{body}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-12 max-w-[880px] items-center justify-between gap-3 px-5">
          <Link to="/"><MooringLogo /></Link>
          <nav className="flex items-center gap-4 text-xs text-ink-dim">
            <Link to="/vendors" className="hidden hover:text-ink sm:inline">Vendor changes</Link>
            <Link to="/" className="hidden hover:text-ink sm:inline">How it works</Link>
            <Link to="/auth" className="hover:text-ink">Sign in</Link>
            <button onClick={monitor} className="h-8 rounded-md bg-brand px-3 text-xs text-primary-foreground hover:bg-brand-hover">Check my stack</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[880px] px-5 pb-14 pt-6">
        <Link to="/vendors" className="text-[11px] text-ink-dim hover:text-ink">← All vendors</Link>

        <div className="mt-6 grid gap-4 sm:flex sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-md border border-line bg-surface"><BrandIcon name={vendor.name} className="size-6" /></div>
            <div className="min-w-0">
              <Eyebrow>{vendor.layer} · {lastDays == null ? "Live monitoring active" : `Last change ${lastDays === 0 ? "today" : `${lastDays}d ago`}`}</Eyebrow>
              <h1 className="mt-0.5 text-xl font-medium tracking-tight">{vendor.name} changes & deprecations</h1>
            </div>
          </div>
          <div className="sm:text-right">
            <button onClick={monitor} className="h-8 rounded-md bg-brand px-3.5 text-xs text-primary-foreground hover:bg-brand-hover">Check my stack →</button>
            <p className="mt-2 max-w-[220px] text-[10px] leading-snug text-ink-dim sm:ml-auto">See which of {vendor.name}'s {changes.length} changes affect you · Email or Slack only when one does</p>
          </div>
        </div>

        <section className="mt-6 rounded-lg border border-line bg-surface p-5">
          <h2 className="text-base font-medium">Know which {vendor.name} changes will break your app, before they ship.</h2>
          <p className="mt-2 max-w-[640px] text-xs leading-relaxed text-ink-dim">Mooring checks every {vendor.name} change against the models, endpoints and parameters your app actually uses. When one touches your stack, you see what it breaks, what to change and by when.</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-dim">
            <li>✓ Email or Slack only for Breaking and High</li><li>✓ Everything else waits in your feed</li><li>✓ Add your stack once, choose your vendors</li>
          </ul>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-medium">What changed in the last 90 days <Eyebrow>{changes.length} changes</Eyebrow></h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {metric("Deprecations", tabCount.deprecation, "Calls to a retired model or endpoint start failing on a set date.")}
            {metric("Behaviour changes", tabCount.behaviour, "Same request, different output or counts, and no error raised.")}
            {metric("Pricing changes", tabCount.pricing, "Your bill changes without any change to your code.")}
          </div>
        </section>

        {risky.length > 0 && (
          <section className="mt-6">
            <h2 className="text-sm font-medium">Could these break your app? <Eyebrow>{risky.length} rated breaking or high</Eyebrow></h2>
            <div className="mt-2 space-y-2">
              {risky.map((c) => (
                <article key={c.key} className="rounded-lg border border-line bg-surface p-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2"><SevPill sev={c.severity} /><Eyebrow>{typeLabel(c.changeType)}</Eyebrow>{c.product && <ProductTag p={c.product} />}</div>
                    <Eyebrow>Announced {fmtShort(c.date)}{c.deadline ? ` · Effective ${fmtShort(c.deadline)}` : ""}</Eyebrow>
                  </div>
                  <h3 className="mt-2.5 line-clamp-2 text-sm font-medium text-ink">{c.summary}</h3>
                  <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
                    <div><dt><Eyebrow>Who's affected</Eyebrow></dt><dd className="mt-1 text-ink">{c.section && c.section.length <= 60 ? c.section : c.product ? `${c.product} users` : `${vendor.name} API users`}</dd></div>
                    <div><dt><Eyebrow>What to do</Eyebrow></dt><dd className="mt-1 line-clamp-3 text-ink">{c.impact && !c.summary.startsWith(c.impact.slice(0, 40)) ? c.impact : "Review the vendor notice and test affected calls."}</dd></div>
                    <div><dt><Eyebrow>By when</Eyebrow></dt><dd className="mt-1 text-ink">{c.deadline ? <>{fmtShort(c.deadline)}{daysLeft(c.deadline) > 0 && <> · <span className="text-p0">{daysLeft(c.deadline)} days left</span></>}</> : c.severity === "Critical" ? "Already live" : "Next release"}</dd></div>
                  </dl>
                  {c.before && <p className="mt-3 line-clamp-2 text-[11px] text-ink-dim">Before: {c.before}</p>}
                  <button onClick={monitor} className="mt-3 flex h-8 w-full items-center gap-2 rounded-md border border-dashed border-line px-3 text-[11px] hover:bg-canvas">
                    <Lock className="size-3 text-ink-dim" /><span className="font-medium">Affects your stack?</span><span className="hidden h-1 w-24 rounded-full bg-line sm:block" /><span className="ml-auto text-brand">Check my stack →</span>
                  </button>
                  {c.sourceUrl && <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="mt-2.5 inline-block text-[11px] text-brand">Vendor source ↗</a>}
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="mt-2 grid gap-3 rounded-lg bg-nav p-4 sm:flex sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-nav-foreground"><span className="text-nav-muted">Changelogs tell everyone everything.</span> Add your stack, and Mooring shows only the Behaviour changes, Deprecations and Pricing changes that touch it.</p>
          <button onClick={monitor} className="h-8 shrink-0 rounded-md bg-brand px-3.5 text-xs text-primary-foreground hover:bg-brand-hover">Check my stack</button>
        </section>

        <section className="mt-8">
          <h2 className="text-sm font-medium">All changes</h2>
          <div className="mt-3 flex gap-1 overflow-x-auto border-b border-line">
            {TABS.map(([t, label]) => (
              <button key={t} onClick={() => { setTab(t); setShown(PAGE); }} className={cn("-mb-px shrink-0 border-b-2 px-2.5 pb-2 text-xs", tab === t ? "border-brand text-ink" : "border-transparent text-ink-dim hover:text-ink")}>
                {label} <span className="font-mono text-[10px] text-ink-faint">{tabCount[t]}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
            <label className="col-span-2 flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md border border-line bg-surface px-2.5">
              <Search className="size-3 shrink-0 text-ink-faint" />
              <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} placeholder="Search changes, endpoints, params…" aria-label="Search changes" className="min-w-0 flex-1 bg-transparent text-[11px] outline-hidden placeholder:text-ink-faint" />
            </label>
            <select aria-label="Product" value={product} onChange={(e) => setProduct(e.target.value)} className="h-8 rounded-md border border-line bg-surface px-2 text-[11px]">
              <option value="all">Product: All</option>
              {vendor.products.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as "newest" | "oldest")} className="h-8 rounded-md border border-line bg-surface px-2 text-[11px]">
              <option value="newest">Sort: Newest</option><option value="oldest">Sort: Oldest</option>
            </select>
          </div>

          {data.error && <p className="mt-4 text-xs text-ink-dim">{data.error}</p>}
          {!data.error && filtered.length === 0 && (
            <div className="mt-4 rounded-lg border border-dashed border-line bg-surface p-5 text-xs text-ink-dim">
              {changes.length === 0 ? `Live monitoring is active for ${vendor.name}. Its history is being added — add it to your stack and Mooring flags new changes the moment they land.` : "No changes match these filters."}
            </div>
          )}

          {groups.map((g) => (
            <div key={g.date} className="mt-5">
              <div className="flex justify-between px-0.5"><span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink">{fmtDay(g.date)}</span><Eyebrow>{g.items.length} {g.items.length === 1 ? "change" : "changes"}</Eyebrow></div>
              <div className="mt-2 space-y-2">
                {g.items.map((c) => {
                  const isOpen = open.has(c.key);
                  return (
                    <div key={c.key} className="rounded-lg border border-line bg-surface">
                      <button onClick={() => toggle(c.key)} aria-expanded={isOpen} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3 text-left">
                        <span className="flex min-w-0 items-center gap-2"><SevPill sev={c.severity} /><span className="hidden shrink-0 sm:inline"><Eyebrow>{typeLabel(c.changeType)}</Eyebrow></span><span className="truncate text-[13px] font-medium text-ink">{c.summary}</span></span>
                        <span className="flex items-center gap-2">{c.product && <span className="hidden sm:inline-flex"><ProductTag p={c.product} /></span>}<ChevronDown className={cn("size-3 text-ink-dim transition-transform duration-200", isOpen && "rotate-180")} /></span>
                      </button>
                      {isOpen && (
                        <div className="space-y-1.5 px-4 pb-3 text-xs text-ink-dim">
                          <p className="text-ink">{c.summary}</p>
                          {c.section && !c.summary.startsWith(c.section.slice(0, 40)) && <p><span className="font-medium text-ink">Impact · </span>{c.section}</p>}
                          {c.before && <p><span className="font-medium text-ink">Before · </span>{c.before}</p>}
                          {c.impact && !c.summary.startsWith(c.impact.slice(0, 40)) && <p><span className="font-medium text-ink">Action · </span>{c.impact}</p>}
                          {c.sourceUrl && <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="inline-block text-[11px] text-brand">Vendor source ↗</a>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {filtered.length > shown && (
            <div className="mt-5 text-center"><button onClick={() => setShown((n) => n + PAGE)} className="h-8 rounded-md border border-line bg-surface px-3 text-[11px] hover:bg-canvas">Load older changes</button></div>
          )}
          <p className="mt-4 text-center text-[11px] text-ink-dim">Using more vendors than {vendor.name}? <Link to="/vendors" className="text-brand">See all vendors →</Link></p>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[880px] flex-wrap items-center justify-between gap-2 px-5 py-5 text-[10px] text-ink-dim">
          <span>© 2026 Mooring. The reliability agent for your AI stack.</span>
          <span className="flex gap-4"><Link to="/vendors" className="hover:text-ink">Vendor changes</Link><Link to="/privacy" className="hover:text-ink">Privacy</Link><Link to="/terms" className="hover:text-ink">Terms</Link></span>
        </div>
      </footer>
    </div>
  );
}
