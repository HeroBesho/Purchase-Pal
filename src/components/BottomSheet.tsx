import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { useI18n } from "@/lib/i18n";

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: BottomSheetProps) {
  const { t } = useI18n();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[1px] data-[state=closed]:animate-[veil-out_0.18s_ease_both] data-[state=open]:animate-[veil-in_0.2s_ease_both]"
          style={{ animationFillMode: "both" }}
        />
        <Dialog.Content
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[22px] bg-surface shadow-[var(--shadow-float)] ring-1 ring-ink/5 outline-none data-[state=closed]:animate-[sheet-down_0.18s_ease_both] data-[state=open]:animate-[sheet-up_0.24s_cubic-bezier(0.2,0.85,0.3,1)_both]"
          aria-describedby={undefined}
        >
          <div className="shrink-0 px-5 pt-3">
            <div className="mx-auto h-1 w-10 rounded-full bg-line" />
            <div className="mt-3 mb-1 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Dialog.Title className="truncate text-base font-semibold">{title}</Dialog.Title>
                {description ? (
                  <p className="mt-0.5 truncate text-[11px] text-muted">{description}</p>
                ) : null}
              </div>
              <Dialog.Close
                aria-label={t("close")}
                className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-base text-muted transition-colors hover:text-ink"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>
          </div>

          <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pt-2 pb-5">
            {children}
          </div>

          {footer ? (
            <div className="shrink-0 border-t border-line bg-surface px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
