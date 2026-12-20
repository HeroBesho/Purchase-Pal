import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";

import { AppShell } from "@/components/AppShell";
import { BarList } from "@/components/StatTile";
import { byCategory, byMonth, byProduct } from "@/lib/analytics";
import { categoryMeta } from "@/lib/categories";
import { useMoney } from "@/lib/currency";
import { formatMonth } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: [
      { title: "Statistics — Purchase Log" },
      {
        name: "description",
        content:
          "Visualise spending by category, spending over time, top products by spending and by how often you buy them.",
      },
      { property: "og:title", content: "Statistics — Purchase Log" },
      {
        property: "og:description",
        content: "Charts for category spend, monthly trends and your top products.",
      },
    ],
  }),
  component: StatsPage,
});

function StatsPage() {
  const { t, lang, categoryLabel } = useI18n();
  const money = useMoney();
  const { products, purchases } = useStore();

  const cats = byCategory(products, purchases);
  const prods = byProduct(products, purchases);
  const months = byMonth(purchases);

  const chartData = useMemo(
    () => months.map((m) => ({ name: formatMonth(m.key, lang), total: Math.round(m.total) })),
    [months, lang],
  );

  const catMax = cats[0]?.total ?? 1;
  const spendMax = prods[0]?.total ?? 1;
  const freq = prods.slice().sort((a, b) => b.count - a.count).slice(0, 6);
  const freqMax = freq[0]?.count ?? 1;

  if (purchases.length === 0) {
    return (
      <AppShell title={t("stats")}>
        <div className="card-surface rise p-8 text-center">
          <p className="text-sm font-semibold">{t("noProducts")}</p>
          <p className="mt-1 text-xs text-muted">{t("noProductsHint")}</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={t("stats")} subtitle={t("summary")}>
      <section className="card-surface rise min-w-0 overflow-hidden p-4">
        <h2 className="mb-3 text-sm font-semibold">{t("monthlySpending")}</h2>
        <div className="-mx-2 h-52 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)", fontSize: 10 }}
                interval="preserveStartEnd"
              />
              <Tooltip
                cursor={{ fill: "var(--tint)", opacity: 0.4 }}
                formatter={(v: number) => money(v)}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="total" fill="var(--accent)" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card-surface rise min-w-0 p-4">
        <h2 className="mb-3 text-sm font-semibold">{t("byCategory")}</h2>
        <BarList
          rows={cats.map((c) => ({
            key: c.key,
            label: `${categoryMeta(c.key as never).emoji} ${categoryLabel(c.key)}`,
            value: money(c.total),
            ratio: c.total / catMax,
            hex: categoryMeta(c.key as never).hex,
          }))}
        />
      </section>

      <section className="card-surface rise min-w-0 p-4">
        <h2 className="mb-3 text-sm font-semibold">{t("topBySpending")}</h2>
        <BarList
          rows={prods.slice(0, 6).map((p) => ({
            key: p.key,
            label: p.label ?? "—",
            value: money(p.total),
            ratio: p.total / spendMax,
            hex: categoryMeta(products.find((x) => x.id === p.key)?.category ?? "other").hex,
          }))}
        />
      </section>

      <section className="card-surface rise min-w-0 p-4">
        <h2 className="mb-3 text-sm font-semibold">{t("topByFrequency")}</h2>
        <BarList
          rows={freq.map((p) => ({
            key: p.key,
            label: p.label ?? "—",
            value: `${p.count} ${t("times")}`,
            ratio: p.count / freqMax,
            hex: categoryMeta(products.find((x) => x.id === p.key)?.category ?? "other").hex,
          }))}
        />
      </section>
    </AppShell>
  );
}
