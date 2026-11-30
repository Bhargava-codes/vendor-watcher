import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MooringLogo } from "./MooringLogo";

export function LegalPage({ title, introduction, children }: { title: string; introduction: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface text-ink">
      <header className="border-b border-line">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 px-5 sm:px-8">
          <Button asChild variant="ghost" className="h-auto p-0 hover:bg-transparent">
            <Link to="/" aria-label="Mooring home"><MooringLogo /></Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-ink-dim">
            <Link to="/"><ArrowLeft />Back to Mooring</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="font-mono text-xs text-ink-faint">Last updated November 30, 2026</p>
        <h1 className="mt-4 text-3xl font-medium leading-tight sm:text-4xl">{title}</h1>
        <p className="mt-5 text-base leading-7 text-ink-dim">{introduction}</p>
        <div className="mt-10 space-y-9 text-sm leading-7 text-ink-dim [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-medium [&_h2]:text-ink [&_li]:pl-1 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_section]:break-words">
          {children}
        </div>
      </main>
      <footer className="border-t border-line bg-canvas">
        <nav aria-label="Legal navigation" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-6 text-xs text-ink-dim sm:px-8">
          <span className="mr-auto">© 2026 Mooring</span>
          <Button asChild variant="link" size="sm" className="px-0 text-brand"><Link to="/privacy">Privacy Policy</Link></Button>
          <Button asChild variant="link" size="sm" className="px-0 text-brand"><Link to="/terms">Terms of Service</Link></Button>
        </nav>
      </footer>
    </div>
  );
}