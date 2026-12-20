import { History, MoreVertical, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ActionSheet, type ActionItem } from "./ActionSheet";
import { BuyAgainSheet } from "./BuyAgainSheet";
import { ConfirmDialog } from "./ConfirmDialog";
import { EditProductSheet } from "./EditSheets";
import { ProductDetailsSheet } from "./ProductDetailsSheet";
import { categoryMeta } from "@/lib/categories";
import { useMoney } from "@/lib/currency";
import { formatDate } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { ProductSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductCard({ summary, index = 0 }: { summary: ProductSummary; index?: number }) {
  const { t, lang, categoryLabel } = useI18n();
  const money = useMoney();
  const { deleteProduct } = useStore();
  const meta = categoryMeta(summary.product.category);

  const [menu, setMenu] = useState(false);
  const [details, setDetails] = useState(false);
  const [buy, setBuy] = useState(false);
  const [edit, setEdit] = useState(false);
  const [remove, setRemove] = useState(false);

  const items: ActionItem[] = [
    { label: t("buyAgain"), icon: RefreshCw, onSelect: () => setBuy(true) },
    { label: t("edit"), icon: Pencil, onSelect: () => setEdit(true) },
    { label: t("viewHistory"), icon: History, onSelect: () => setDetails(true) },
    { label: t("delete"), icon: Trash2, onSelect: () => setRemove(true), danger: true },
  ];

  return (
    <>
      <div
        className="card-surface rise flex min-w-0 items-center gap-3 p-3"
        style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
      >
        <button
          type="button"
          onClick={() => setDetails(true)}
          className="flex min-w-0 flex-1 items-center gap-3 text-start"
        >
          {summary.product.photo ? (
            <img
              src={summary.product.photo}
              alt={summary.product.name}
              loading="lazy"
              className="size-12 shrink-0 rounded-[10px] object-cover"
            />
          ) : (
            <span
              className={cn(
                "grid size-12 shrink-0 place-items-center rounded-[10px] text-xl",
                meta.chip,
              )}
              aria-hidden
            >
              {meta.emoji}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 items-baseline justify-between gap-2">
              <span className="truncate text-sm font-semibold">{summary.product.name}</span>
              <span className="shrink-0 font-mono text-sm font-semibold tabular-nums">
                {money(summary.lastPrice)}
              </span>
            </span>
            <span className="mt-0.5 flex min-w-0 items-baseline justify-between gap-2">
              <span className="truncate text-[11px] text-muted">
                {categoryLabel(summary.product.category)} · {summary.count} {t("purchases")}
              </span>
              <span className="shrink-0 text-[11px] text-muted">
                {formatDate(summary.lastDate, lang)}
              </span>
            </span>
            <span className="mt-1 block truncate text-[11px] text-muted">
              {t("totalSpent")}: {money(summary.total)}
            </span>
          </span>
        </button>

        <button
          type="button"
          aria-label={summary.product.name}
          onClick={() => setMenu(true)}
          className="grid size-9 shrink-0 place-items-center rounded-[10px] text-muted transition-colors hover:bg-base active:bg-tint/60"
        >
          <MoreVertical className="size-[18px]" />
        </button>
      </div>

      <ActionSheet
        open={menu}
        onOpenChange={setMenu}
        title={summary.product.name}
        items={items}
      />
      <ProductDetailsSheet
        summary={summary}
        open={details}
        onOpenChange={setDetails}
        onBuyAgain={() => {
          setDetails(false);
          setTimeout(() => setBuy(true), 130);
        }}
      />
      <BuyAgainSheet summary={summary} open={buy} onOpenChange={setBuy} />
      <EditProductSheet product={summary.product} open={edit} onOpenChange={setEdit} />
      <ConfirmDialog
        open={remove}
        onOpenChange={setRemove}
        title={t("deleteProductTitle")}
        body={t("deleteProductBody")}
        confirmLabel={t("delete")}
        onConfirm={() => {
          deleteProduct(summary.product.id);
          toast.success(t("deleted"));
        }}
      />
    </>
  );
}
