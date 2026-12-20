import { ArrowDownRight, ArrowUpRight, Minus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { BottomSheet } from "./BottomSheet";
import { ConfirmDialog } from "./ConfirmDialog";
import { EditPurchaseSheet } from "./EditSheets";
import { categoryMeta } from "@/lib/categories";
import { useMoney } from "@/lib/currency";
import { formatDate } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { ProductSummary, Purchase } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductDetailsSheet({
  summary,
  open,
  onOpenChange,
  onBuyAgain,
}: {
  summary: ProductSummary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBuyAgain: () => void;
}) {
  const { t, lang, categoryLabel } = useI18n();
  const money = useMoney();
  const { deletePurchase } = useStore();
  const meta = categoryMeta(summary.product.category);

  const [editing, setEditing] = useState<Purchase | null>(null);
  const [removing, setRemoving] = useState<Purchase | null>(null);

  const stats: { label: string; value: string }[] = [
    { label: t("totalSpent"), value: money(summary.total) },
    { label: t("purchaseCount"), value: String(summary.count) },
    { label: t("average"), value: money(summary.average) },
    { label: t("lowest"), value: money(summary.min) },
    { label: t("highest"), value: money(summary.max) },
    { label: t("lastPrice"), value: money(summary.lastPrice) },
  ];

  const chronological = summary.purchases.slice().reverse();

  return (
    <>
      <BottomSheet
        open={open}
        onOpenChange={onOpenChange}
        title={summary.product.name}
        description={`${categoryLabel(summary.product.category)} · ${summary.count} ${t("purchases")}`}
        footer={
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              setTimeout(onBuyAgain, 130);
            }}
            className="h-12 w-full rounded-[12px] bg-accent text-sm font-semibold text-surface transition-transform active:scale-[0.99]"
          >
            {t("buyAgain")}
          </button>
        }
      >
        <div className="min-w-0 space-y-4">
          <div className="flex min-w-0 items-center gap-3">
            {summary.product.photo ? (
              <img
                src={summary.product.photo}
                alt={summary.product.name}
                className="size-16 shrink-0 rounded-[12px] object-cover ring-1 ring-ink/5"
              />
            ) : (
              <span
                className={cn("grid size-16 shrink-0 place-items-center rounded-[12px] text-2xl", meta.chip)}
              >
                {meta.emoji}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{summary.product.name}</p>
              <p className="truncate text-[11px] text-muted">
                {t("lastPrice")}: {money(summary.lastPrice)} · {formatDate(summary.lastDate, lang)}
              </p>
              <PriceDelta delta={summary.priceDelta} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="min-w-0 rounded-[10px] bg-base p-2.5">
                <p className="truncate text-[10px] text-muted">{s.label}</p>
                <p className="mt-0.5 truncate font-mono text-[13px] font-semibold tabular-nums">
                  {s.value}
                </p>
              </div>
            ))}
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-muted uppercase">
              {t("priceHistory")}
            </p>
            <div className="mt-2 flex min-w-0 flex-wrap items-center gap-1.5">
              {chronological.map((p, i) => (
                <span key={p.id} className="flex items-center gap-1.5">
                  {i > 0 ? <span className="text-muted">→</span> : null}
                  <span className="rounded-full bg-base px-2.5 py-1 font-mono text-[11px] tabular-nums">
                    {money(p.price)}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-muted uppercase">
              {t("purchaseHistory")}
            </p>
            <ul className="mt-2 min-w-0 space-y-2">
              {summary.purchases.map((p) => (
                <li
                  key={p.id}
                  className="flex min-w-0 items-center gap-2 rounded-[10px] bg-base p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-sm font-semibold tabular-nums">
                      {money(p.price)}
                    </p>
                    <p className="truncate text-[11px] text-muted">
                      {formatDate(p.date, lang)}
                      {p.store ? ` · ${p.store}` : ""}
                      {p.notes ? ` · ${p.notes}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t("edit")}
                    onClick={() => setEditing(p)}
                    className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-surface text-muted ring-1 ring-ink/5"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t("delete")}
                    onClick={() => setRemoving(p)}
                    className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-surface text-clay ring-1 ring-ink/5"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </BottomSheet>

      {editing ? (
        <EditPurchaseSheet
          purchase={editing}
          open={Boolean(editing)}
          onOpenChange={(o) => !o && setEditing(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={t("deleteProductTitle")}
        body={t("deletePurchaseBody")}
        onConfirm={() => {
          if (removing) deletePurchase(removing.id);
          toast.success(t("deleted"));
        }}
      />
    </>
  );
}

export function PriceDelta({ delta }: { delta: number }) {
  const { t } = useI18n();
  const money = useMoney();
  if (delta === 0)
    return (
      <span className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
        <Minus className="size-3" />
        {t("same")}
      </span>
    );
  const up = delta > 0;
  return (
    <span
      className={cn("mt-0.5 flex items-center gap-1 text-[11px] font-medium", up ? "text-clay" : "text-sage")}
    >
      {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
      {money(Math.abs(delta))} {up ? t("increase") : t("decrease")}
    </span>
  );
}
