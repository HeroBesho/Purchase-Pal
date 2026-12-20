import type { ReactNode } from "react";

const fieldClass =
  "w-full min-w-0 rounded-[10px] bg-base px-3 py-2.5 text-sm text-ink outline-none ring-1 ring-ink/5 transition-shadow placeholder:text-muted focus:ring-2 focus:ring-accent/60";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-muted">{label}</span>
        {hint ? <span className="text-[10px] text-muted/80">{hint}</span> : null}
      </span>
      <span className="mt-1 block">{children}</span>
      {error ? <span className="mt-1 block text-[10px] text-clay">{error}</span> : null}
    </label>
  );
}

export { fieldClass };
