import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { BottomSheet } from "./BottomSheet";
import { Field, fieldClass } from "./Field";
import { CATEGORIES, categoryMeta } from "@/lib/categories";
import { useMoney } from "@/lib/currency";
import { todayISO } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { fileToCompressedDataUrl } from "@/lib/image";
import { useStore } from "@/lib/store";
import type { CategoryId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AddPurchaseSheet({
  open,
  onOpenChange,
  initialCategory,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCategory?: CategoryId;
}) {
  const { t, categoryLabel } = useI18n();
  const money = useMoney();
  const { summaries, addPurchase } = useStore();

  const [category, setCategory] = useState<CategoryId | null>(initialCategory ?? null);
  const [productId, setProductId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState(todayISO());
  const [store, setStore] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setCategory(initialCategory ?? null);
      setProductId(undefined);
      setName("");
      setPrice("");
      setDate(todayISO());
      setStore("");
      setNotes("");
      setPhoto(undefined);
      setErrors({});
    }
  }, [open, initialCategory]);

  const inCategory = useMemo(
    () => (category ? summaries.filter((s) => s.product.category === category) : []),
    [category, summaries],
  );

  function pickExisting(id: string) {
    const found = summaries.find((s) => s.product.id === id);
    if (!found) return;
    if (productId === id) {
      setProductId(undefined);
      setName("");
      return;
    }
    setProductId(id);
    setName(found.product.name);
    setPrice(String(found.lastPrice));
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      setPhoto(await fileToCompressedDataUrl(file));
    } finally {
      setBusy(false);
    }
  }

  function submit() {
    const next: { name?: string; price?: string } = {};
    if (!name.trim()) next.name = t("required");
    const value = Number(price);
    if (!price.trim() || Number.isNaN(value) || value < 0) next.price = t("invalidPrice");
    setErrors(next);
    if (Object.keys(next).length > 0 || !category) return;

    addPurchase({
      category,
      productId,
      name,
      price: value,
      date: date || todayISO(),
      store,
      notes,
      photo,
    });
    toast.success(t("added"));
    onOpenChange(false);
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("addPurchase")}
      description={category ? categoryLabel(category) : t("chooseCategory")}
      footer={
        category ? (
          <button
            type="button"
            onClick={submit}
            className="h-12 w-full rounded-[12px] bg-accent text-sm font-semibold text-surface shadow-[var(--shadow-soft)] transition-transform active:scale-[0.99]"
          >
            {t("addPurchaseCta")}
          </button>
        ) : null
      }
    >
      {!category ? (
        <div className="rise grid grid-cols-3 gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className="flex min-w-0 flex-col items-center gap-1.5 rounded-[12px] bg-base px-2 py-3 ring-1 ring-ink/5 transition-transform active:scale-[0.97]"
            >
              <span className={cn("grid size-9 place-items-center rounded-[10px] text-lg", c.chip)}>
                {c.emoji}
              </span>
              <span className="w-full truncate text-center text-[11px] font-medium">
                {categoryLabel(c.id)}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="rise min-w-0 space-y-3">
          <button
            type="button"
            onClick={() => setCategory(null)}
            className="flex items-center gap-2 text-[11px] font-medium text-accent"
          >
            <span className={cn("grid size-6 place-items-center rounded-[8px]", categoryMeta(category).chip)}>
              {categoryMeta(category).emoji}
            </span>
            {t("chooseCategory")}
          </button>

          {inCategory.length > 0 ? (
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted">{t("existingProducts")}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {inCategory.map((s) => (
                  <button
                    key={s.product.id}
                    type="button"
                    onClick={() => pickExisting(s.product.id)}
                    className={cn(
                      "max-w-full truncate rounded-full px-3 py-1.5 text-[11px] font-medium ring-1 ring-ink/5 transition-colors",
                      productId === s.product.id
                        ? "bg-accent text-surface"
                        : "bg-base text-ink hover:bg-tint/60",
                    )}
                  >
                    {s.product.name} · {money(s.lastPrice)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <Field label={t("productName")} hint={t("nameOrPick")} error={errors.name}>
            <input
              className={fieldClass}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setProductId(undefined);
              }}
              placeholder={t("productName")}
            />
          </Field>

          <div className="grid min-w-0 grid-cols-2 gap-3">
            <Field label={t("price")} error={errors.price}>
              <input
                className={cn(fieldClass, "font-mono tabular-nums")}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                inputMode="decimal"
                placeholder="0"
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
              className={cn(fieldClass, "min-h-[72px] resize-none")}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted">
              {t("photo")} · {t("optional")}
            </p>
            <div className="mt-1.5 flex items-center gap-3">
              {photo ? (
                <img
                  src={photo}
                  alt={name || t("photo")}
                  className="size-16 shrink-0 rounded-[10px] object-cover ring-1 ring-ink/5"
                />
              ) : null}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-[10px] bg-base text-sm font-medium text-muted ring-1 ring-ink/5"
              >
                {busy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ImagePlus className="size-4" />
                )}
                <span className="truncate">{t("photo")}</span>
              </button>
              {photo ? (
                <button
                  type="button"
                  aria-label={t("removePhoto")}
                  onClick={() => setPhoto(undefined)}
                  className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-base text-clay ring-1 ring-ink/5"
                >
                  <Trash2 className="size-4" />
                </button>
              ) : null}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void onPhoto(e.target.files?.[0])}
              />
            </div>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
