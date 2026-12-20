import * as Dialog from "@radix-ui/react-dialog";

import { useI18n } from "@/lib/i18n";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const { t } = useI18n();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/30 data-[state=open]:animate-[veil-in_0.18s_ease_both]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-4 top-1/2 z-[70] mx-auto w-auto max-w-sm -translate-y-1/2 rounded-[16px] bg-surface p-5 shadow-[var(--shadow-float)] ring-1 ring-ink/5 outline-none data-[state=open]:animate-[fade-up_0.2s_ease_both]"
        >
          <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
          <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
          <div className="mt-5 flex gap-2">
            <Dialog.Close className="h-11 flex-1 rounded-[10px] bg-base text-sm font-medium text-ink ring-1 ring-ink/5 transition-colors hover:bg-tint/50">
              {t("cancel")}
            </Dialog.Close>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onOpenChange(false);
              }}
              className="h-11 flex-1 rounded-[10px] bg-clay text-sm font-semibold text-surface transition-transform active:scale-[0.98]"
            >
              {confirmLabel ?? t("delete")}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
