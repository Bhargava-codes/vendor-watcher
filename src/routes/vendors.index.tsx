import { createFileRoute, Link } from "@tanstack/react-router";
import { MooringLogo } from "@/components/driftwatch/MooringLogo";
import { BrandIcon } from "@/components/brand/BrandIcon";
import { BLOCKS } from "@/lib/mooring-setup";
import { VENDOR_PAGES } from "@/lib/vendor-pages";

const TITLE = "AI vendor changelogs & breaking changes — Mooring";
const DESC = "Breaking changes, deprecations and pricing shifts across LLM, vector store, framework, speech-to-text and text-to-speech vendors.";

export const Route = createFileRoute("/vendors/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://mooring.today/vendors" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://mooring.today/vendors" }],
  }),
  component: VendorsIndex,
});

function VendorsIndex() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <Link to="/"><MooringLogo /></Link>
          <Link to="/auth" className="text-xs text-ink-dim hover:text-ink">Sign in</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="text-2xl font-medium tracking-tight">AI vendor changes</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-dim">{DESC}</p>
        {BLOCKS.map((b) => (
          <section key={b.id} className="mt-8">
            <h2 className="text-sm font-medium">{b.title}</h2>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {VENDOR_PAGES.filter((v) => v.block === b.id).map((v) => (
                <li key={v.slug}>
                  <Link to="/vendors/$vendorId" params={{ vendorId: v.slug }} className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-surface p-3 text-sm hover:border-brand">
                    <BrandIcon name={v.name} className="size-6 shrink-0" />
                    <span className="truncate">{v.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
