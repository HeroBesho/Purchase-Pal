import * as Dialog from "@radix-ui/react-dialog";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

export interface ActionItem {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  danger?: boolean;
}

export function ActionSheet({
  open,
  onOpenChange,
  title,
  items,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  items: ActionItem[];
}) {
  const { t } = useI18n();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/25 data-[state=closed]:animate-[veil-out_0.16s_ease_both] data-[state=open]:animate-[veil-in_0.18s_ease_both]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-[60] mx-auto w-full max-w-md overflow-hidden rounded-t-[22px] bg-surface px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-float)] outline-none data-[state=closed]:animate-[sheet-down_0.16s_ease_both] data-[state=open]:animate-[sheet-up_0.2s_cubic-bezier(0.2,0.85,0.3,1)_both]"
        >
          <div className="mx-auto h-1 w-10 rounded-full bg-line" />
          <Dialog.Title className="mt-3 truncate px-1 text-[11px] font-medium tracking-wide text-muted uppercase">
            {title}
          </Dialog.Title>
          <div className="mt-2 flex flex-col">
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  // let the sheet close before the next one opens
                  setTimeout(item.onSelect, 130);
                }}
                className={cn(
                  "flex min-w-0 items-center gap-3 rounded-[10px] px-3 py-3 text-start text-sm font-medium transition-colors active:bg-tint/60",
                  item.danger ? "text-clay" : "text-ink",
                )}
              >
                <item.icon className="size-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>
          <Dialog.Close className="mt-2 h-11 w-full rounded-[10px] bg-base text-sm font-medium text-muted">
            {t("cancel")}
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
