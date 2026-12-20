import { Link, createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { ProductCard } from "@/components/ProductCard";
import { BarList, StatTile } from "@/components/StatTile";
import { byCategory, rangeFor, inRange, totalOf, highest } from "@/lib/analytics";
import { categoryMeta } from "@/lib/categories";
import { useMoney } from "@/lib/currency";
import { formatDate } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Purchase Log — Track spending offline" },
      {
        name: "description",
        content:
          "Record purchases, reuse products, follow price changes and generate spending reports — entirely on your device, in Arabic or English.",
      },
      { property: "og:title", content: "Purchase Log — Track spending offline" },
      {
        property: "og:description",
        content: "A private, offline purchase tracker with reports and statistics.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { t, lang, categoryLabel } = useI18n();
  const money = useMoney();
  const { products, purchases, summaries, ready } = useStore();

  const month = rangeFor("month");
  const monthTotal = totalOf(inRange(purchases, month.from, month.to));
  const total = totalOf(purchases);
  const top = summaries.slice().sort((a, b) => b.count - a.count)[0];
  const priciest = highest(purchases);
  const priciestName = priciest
    ? (products.find((p) => p.id === priciest.productId)?.name ?? "—")
    : "—";

  const cats = byCategory(products, purchases);
  const catMax = cats[0]?.total ?? 1;

  const recent = purchases
    .slice()
    .sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)))
    .slice(0, 5);

  return (
    <AppShell title={t("appName")} subtitle={t("appTagline")}>
      {!ready ? null : purchases.length === 0 ? (
        <div className="card-surface rise p-8 text-center">
          <p className="text-4xl" aria-hidden>
            🧾
          </p>
          <p className="mt-3 text-sm font-semibold">{t("noProducts")}</p>
          <p className="mt-1 text-xs text-muted">{t("noProductsHint")}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <StatTile label={t("totalSpending")} value={money(total)} accent />
            <StatTile label={t("thisMonth")} value={money(monthTotal)} />
            <StatTile label={t("purchaseCount")} value={String(purchases.length)} />
            <StatTile label={t("uniqueProducts")} value={String(products.length)} />
            <StatTile
              label={t("mostPurchased")}
              value={top?.product.name ?? "—"}
              sub={top ? `${top.count} ${t("times")}` : undefined}
              className="col-span-2"
            />
            <StatTile
              label={t("mostExpensive")}
              value={priciest ? money(priciest.price) : "—"}
              sub={priciestName}
              className="col-span-2"
            />
          </div>

          <section className="card-surface rise min-w-0 p-4">
            <h2 className="mb-3 text-sm font-semibold">{t("byCategory")}</h2>
            <BarList
              rows={cats.slice(0, 6).map((c) => ({
                key: c.key,
                label: `${categoryMeta(c.key as never).emoji} ${categoryLabel(c.key)}`,
                value: money(c.total),
                ratio: c.total / catMax,
                hex: categoryMeta(c.key as never).hex,
                meta: `${c.count} ${t("purchases")}`,
              }))}
            />
          </section>

          <section className="min-w-0">
            <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
              <h2 className="truncate text-sm font-semibold">{t("recent")}</h2>
              <Link to="/products" className="shrink-0 text-[11px] font-medium text-accent">
                {t("viewAll")}
              </Link>
            </div>
            <ul className="min-w-0 space-y-2">
              {recent.map((p, i) => {
                const product = products.find((x) => x.id === p.productId);
                const meta = categoryMeta(product?.category ?? "other");
                return (
                  <li
                    key={p.id}
                    className="card-surface rise flex min-w-0 items-center gap-3 p-3"
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${meta.chip}`}>
                      {meta.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {product?.name ?? "—"}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {formatDate(p.date, lang)}
                        {p.store ? ` · ${p.store}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-sm tabular-nums">{money(p.price)}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="min-w-0">
            <h2 className="mb-2 px-1 text-sm font-semibold">{t("topProducts")}</h2>
            <div className="min-w-0 space-y-2">
              {summaries.slice(0, 3).map((s, i) => (
                <ProductCard key={s.product.id} summary={s} index={i} />
              ))}
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}
