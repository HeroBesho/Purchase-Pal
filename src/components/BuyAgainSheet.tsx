import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BottomSheet } from "./BottomSheet";
import { Field, fieldClass } from "./Field";
import { useMoney } from "@/lib/currency";
import { todayISO } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { ProductSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BuyAgainSheet({
  summary,
  open,
  onOpenChange,
}: {
  summary: ProductSummary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const money = useMoney();
  const { buyAgain } = useStore();

  const [changed, setChanged] = useState(false);
  const [price, setPrice] = useState(String(summary.lastPrice));
  const [date, setDate] = useState(todayISO());
  const [store, setStore] = useState(summary.purchases[0]?.store ?? "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (open) {
      setChanged(false);
      setPrice(String(summary.lastPrice));
      setDate(todayISO());
      setStore(summary.purchases[0]?.store ?? "");
      setNotes("");
      setError(undefined);
    }
  }, [open, summary]);

  function submit() {
    const value = changed ? Number(price) : summary.lastPrice;
    if (Number.isNaN(value) || value < 0 || (changed && !price.trim())) {
      setError(t("invalidPrice"));
      return;
    }
    buyAgain(summary.product.id, { price: value, date: date || todayISO(), store, notes });
    toast.success(t("added"));
    onOpenChange(false);
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("buyAgain")}
      description={summary.product.name}
      footer={
        <button
          type="button"
          onClick={submit}
          className="h-12 w-full rounded-[12px] bg-accent text-sm font-semibold text-surface transition-transform active:scale-[0.99]"
        >
          {t("addPurchaseCta")}
        </button>
      }
    >
      <div className="rise min-w-0 space-y-3">
        <div className="card-surface flex min-w-0 items-center justify-between gap-2 p-3">
          <span className="truncate text-[11px] text-muted">{t("lastPrice")}</span>
          <span className="shrink-0 font-mono text-sm font-semibold tabular-nums">
            {money(summary.lastPrice)}
          </span>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted">{t("priceChanged")}</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {[
              { label: t("no"), value: false },
              { label: t("yes"), value: true },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setChanged(opt.value)}
                className={cn(
                  "h-11 rounded-[10px] text-sm font-medium ring-1 ring-ink/5 transition-colors",
                  changed === opt.value ? "bg-accent text-surface" : "bg-base text-ink",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {changed ? (
          <Field label={t("newPrice")} error={error}>
            <input
              className={cn(fieldClass, "font-mono tabular-nums")}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="decimal"
              autoFocus
            />
          </Field>
        ) : null}

        <Field label={t("date")}>
          <input
            type="date"
            className={fieldClass}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>

        <Field label={t("store")} hint={t("optional")}>
          <input className={fieldClass} value={store} onChange={(e) => setStore(e.target.value)} />
        </Field>

        <Field label={t("notes")} hint={t("optional")}>
          <textarea
            className={cn(fieldClass, "min-h-[64px] resize-none")}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
      </div>
    </BottomSheet>
  );
}
