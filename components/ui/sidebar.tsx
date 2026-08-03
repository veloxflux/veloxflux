"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { LangSwitcher } from "@/components/ui/lang-switcher";
import { dict, type Lang } from "@/lib/i18n";

export function Sidebar({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = dict[lang];

  const NAV = [
    { href: "/dashboard", label: t.nav.overview, icon: "◆" },
    { href: "/clients", label: t.nav.clients, icon: "◇" },
    { href: "/projects", label: t.nav.projects, icon: "▣" },
    { href: "/time", label: t.nav.time, icon: "◷" },
    { href: "/invoices", label: t.nav.invoices, icon: "▤" },
    { href: "/expenses", label: t.nav.expenses, icon: "▽" },
    { href: "/agreements", label: t.nav.agreements, icon: "✎" },
    { href: "/taxes", label: t.nav.taxes, icon: "●" },
  ];

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-56 shrink-0 border-r border-line bg-white h-screen sticky top-0 flex flex-col">
      <div className="px-5 py-6 border-b border-line space-y-3">
        <div className="inline-flex items-center gap-2">
          <Logo size={24} />
          <span className="font-display font-bold text-base tracking-tight text-ink">
            VeloxFlux
          </span>
        </div>
        <LangSwitcher lang={lang} />
      </div>

      <nav className="flex-1 py-4 px-3 space-y-0.5">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-stamp text-sm transition-colors ${
                active
                  ? "bg-ink text-paper font-medium"
                  : "text-inkdim hover:bg-paperdim hover:text-ink"
              }`}
            >
              <span className="text-xs opacity-70">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-line">
        <button
          onClick={handleSignOut}
          className="w-full text-left px-3 py-2 rounded-stamp text-sm text-inkdim hover:bg-paperdim hover:text-brick transition-colors"
        >
          {t.nav.signOut}
        </button>
      </div>
    </aside>
  );
}
