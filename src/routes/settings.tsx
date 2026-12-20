import { createFileRoute } from "@tanstack/react-router";
import { Download, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { CURRENCIES, useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { AppData } from "@/lib/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Purchase Log" },
      {
        name: "description",
        content:
          "Choose your language and currency, export your purchase data as JSON, restore a backup or clear everything.",
      },
      { property: "og:title", content: "Settings — Purchase Log" },
      {
        property: "og:description",
        content: "Language, currency, backup and restore for your local purchase log.",
      },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t, lang, setLang } = useI18n();
  const { code, setCode } = useCurrency();
  const { exportJSON, replaceAll } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const onExport = () => {
    const blob = new Blob([exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `purchase-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("exported"));
  };

  const onImport = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as Partial<AppData>;
      if (!Array.isArray(parsed.products) || !Array.isArray(parsed.purchases)) {
        throw new Error("bad file");
      }
      replaceAll({ products: parsed.products, purchases: parsed.purchases });
      toast.success(t("imported"));
    } catch {
      toast.error(t("importFailed"));
    }
  };

  return (
    <AppShell title={t("settings")} subtitle={t("appName")}>
      <section className="rise rounded-[16px] bg-surface p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-semibold">{t("language")}</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["ar", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={cn(
                "h-11 rounded-[10px] text-sm font-medium transition-colors",
                lang === l ? "bg-accent text-surface" : "bg-base text-ink",
              )}
            >
              {l === "ar" ? "العربية" : "English"}
            </button>
          ))}
        </div>
      </section>

      <section className="rise rounded-[16px] bg-surface p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-semibold">{t("currencyLabel")}</h2>
        <p className="mt-1 text-xs text-muted">{t("currencyHint")}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCode(c.code)}
              className={cn(
                "min-w-0 truncate rounded-[10px] px-2 py-2.5 text-xs font-medium transition-colors",
                code === c.code ? "bg-accent text-surface" : "bg-base text-ink",
              )}
            >
              {c.symbol[lang]}
            </button>
          ))}
        </div>
      </section>

      <section className="rise rounded-[16px] bg-surface p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-semibold">{t("exportData")}</h2>
        <p className="mt-1 text-xs text-muted">{t("exportHint")}</p>
        <button
          type="button"
          onClick={onExport}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-accent text-sm font-semibold text-surface transition-transform active:scale-[0.98]"
        >
          <Download className="size-[18px]" />
          {t("exportData")}
        </button>

        <h2 className="mt-5 text-sm font-semibold">{t("importData")}</h2>
        <p className="mt-1 text-xs text-muted">{t("importHint")}</p>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-base text-sm font-semibold text-ink ring-1 ring-ink/5"
        >
          <Upload className="size-[18px]" />
          {t("importData")}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onImport(file);
            e.target.value = "";
          }}
        />
      </section>

      <section className="rise rounded-[16px] bg-surface p-4 shadow-[var(--shadow-card)]">
        <p className="text-xs leading-relaxed text-muted">{t("dataStored")}</p>
        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-base text-sm font-semibold text-clay ring-1 ring-ink/5"
        >
          <Trash2 className="size-[18px]" />
          {t("clearAll")}
        </button>
      </section>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title={t("clearAll")}
        body={t("clearAllBody")}
        onConfirm={() => {
          replaceAll({ products: [], purchases: [] });
          toast.success(t("deleted"));
        }}
      />
    </AppShell>
  );
}
