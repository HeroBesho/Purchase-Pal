import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BottomSheet } from "./BottomSheet";
import { Field, fieldClass } from "./Field";
import { CATEGORIES } from "@/lib/categories";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { CategoryId, Product, Purchase } from "@/lib/types";
import { cn } from "@/lib/utils";

export function EditProductSheet({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, categoryLabel } = useI18n();
  const { updateProduct } = useStore();
  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState<CategoryId>(product.category);

  useEffect(() => {
    if (open) {
      setName(product.name);
      setCategory(product.category);
    }
  }, [open, product]);

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("editProduct")}
      description={product.name}
      footer={
        <button
          type="button"
          onClick={() => {
            if (!name.trim()) return;
            updateProduct(product.id, { name, category });
            toast.success(t("saved"));
            onOpenChange(false);
          }}
          className="h-12 w-full rounded-[12px] bg-accent text-sm font-semibold text-surface transition-transform active:scale-[0.99]"
        >
          {t("save")}
        </button>
      }
    >
      <div className="min-w-0 space-y-3">
        <Field label={t("productName")}>
          <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted">{t("category")}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={cn(
                  "max-w-full truncate rounded-full px-3 py-1.5 text-[11px] font-medium ring-1 ring-ink/5 transition-colors",
                  category === c.id ? "bg-accent text-surface" : "bg-base text-ink",
                )}
              >
                {c.emoji} {categoryLabel(c.id)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}

export function EditPurchaseSheet({
  purchase,
  open,
  onOpenChange,
}: {
  purchase: Purchase;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const { updatePurchase } = useStore();
  const [price, setPrice] = useState(String(purchase.price));
  const [date, setDate] = useState(purchase.date);
  const [store, setStore] = useState(purchase.store ?? "");
  const [notes, setNotes] = useState(purchase.notes ?? "");
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (open) {
      setPrice(String(purchase.price));
      setDate(purchase.date);
      setStore(purchase.store ?? "");
      setNotes(purchase.notes ?? "");
      setError(undefined);
    }
  }, [open, purchase]);

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("editPurchase")}
      footer={
        <button
          type="button"
          onClick={() => {
            const value = Number(price);
            if (!price.trim() || Number.isNaN(value) || value < 0) {
              setError(t("invalidPrice"));
              return;
            }
            updatePurchase(purchase.id, { price: value, date, store, notes });
            toast.success(t("saved"));
            onOpenChange(false);
          }}
          className="h-12 w-full rounded-[12px] bg-accent text-sm font-semibold text-surface transition-transform active:scale-[0.99]"
        >
          {t("save")}
        </button>
      }
    >
      <div className="min-w-0 space-y-3">
        <div className="grid min-w-0 grid-cols-2 gap-3">
          <Field label={t("price")} error={error}>
            <input
              className={cn(fieldClass, "font-mono tabular-nums")}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="decimal"
            />
          </Field>
          <Field label={t("date")}>
            <input
              type="date"
              className={fieldClass}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
        </div>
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
