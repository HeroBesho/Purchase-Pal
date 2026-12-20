import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  sub,
  accent,
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "card-surface rise min-w-0 p-3.5",
        accent && "bg-accent-soft ring-0",
        className,
      )}
    >
      <p className="truncate text-[11px] font-medium text-muted">{label}</p>
      <p className="mt-1 truncate font-mono text-lg font-semibold tabular-nums">{value}</p>
      {sub ? <p className="mt-0.5 truncate text-[11px] text-muted">{sub}</p> : null}
    </div>
  );
}

export function BarList({
  rows,
}: {
  rows: { key: string; label: string; value: string; ratio: number; hex: string; meta?: string }[];
}) {
  if (rows.length === 0) return null;
  return (
    <ul className="min-w-0 space-y-3">
      {rows.map((row, i) => (
        <li key={row.key} className="min-w-0">
          <div className="flex min-w-0 items-baseline justify-between gap-2">
            <span className="truncate text-sm font-medium">{row.label}</span>
            <span className="shrink-0 font-mono text-xs tabular-nums text-muted">{row.value}</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-base">
            <div
              className="bar-fill h-full rounded-full"
              style={{
                width: `${Math.max(3, Math.round(row.ratio * 100))}%`,
                backgroundColor: row.hex,
                animationDelay: `${i * 40}ms`,
              }}
            />
          </div>
          {row.meta ? <p className="mt-1 truncate text-[11px] text-muted">{row.meta}</p> : null}
        </li>
      ))}
    </ul>
  );
}
