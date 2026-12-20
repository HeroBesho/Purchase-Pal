import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, FileText, Home, Package, Plus, Settings } from "lucide-react";
import { useState, type ReactNode } from "react";

import { AddPurchaseSheet } from "./AddPurchaseSheet";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", key: "home", icon: Home },
  { to: "/products", key: "products", icon: Package },
  { to: "/report", key: "report", icon: FileText },
  { to: "/stats", key: "stats", icon: BarChart3 },
  { to: "/settings", key: "settings", icon: Settings },
] as const;

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const [add, setAdd] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-base">
      <div className="mx-auto w-full max-w-md px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-32">
        <header className="rise min-w-0 pt-2 pb-4">
          <h1 className="truncate text-xl font-semibold tracking-tight">{title}</h1>
          {subtitle ? <p className="mt-0.5 truncate text-xs text-muted">{subtitle}</p> : null}
        </header>
        <main className="min-w-0 space-y-4">{children}</main>
      </div>

      <button
        type="button"
        onClick={() => setAdd(true)}
        aria-label={t("addPurchase")}
        className="fixed bottom-[calc(4.75rem+max(0.5rem,env(safe-area-inset-bottom)))] end-4 z-40 grid size-14 place-items-center rounded-full bg-accent text-surface shadow-[var(--shadow-float)] transition-transform active:scale-95 md:end-[calc(50%-13rem)]"
      >
        <Plus className="size-6" />
      </button>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur">
        <ul className="mx-auto flex w-full max-w-md items-stretch justify-between px-1 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))]">
          {TABS.map((tab) => {
            const active = pathname === tab.to;
            return (
              <li key={tab.to} className="min-w-0 flex-1">
                <Link
                  to={tab.to}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-0.5 rounded-[10px] px-1 py-1.5 transition-colors",
                    active ? "text-accent" : "text-muted",
                  )}
                >
                  <tab.icon className="size-[18px] shrink-0" />
                  <span className="w-full truncate text-center text-[10px] font-medium">
                    {t(tab.key)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <AddPurchaseSheet open={add} onOpenChange={setAdd} />
    </div>
  );
}
