import { AlertDialog } from "radix-ui";
import { type ReactNode, useRef } from "react";
import { Button } from "../primitives/Button";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  pending: boolean;
  onConfirm: () => void;
  /** Shown above the buttons when the action failed; the dialog stays open so it can be retried. */
  error?: ReactNode | undefined;
  /**
   * Where focus goes on close, when the opener is no longer the right place (e.g. it is about to
   * disappear). Return null to fall back to the element that was focused when the dialog opened.
   */
  focusAfterClose?: (() => HTMLElement | null) | undefined;
};

/**
 * A destructive confirmation (Radix AlertDialog, styled by us). Focus starts on Cancel, Esc closes,
 * focus returns to whatever opened it. Radix only restores focus to its own Trigger, and this dialog
 * is controlled without one, so it remembers the opener itself. The confirm button is not an
 * AlertDialog.Action, so the dialog stays open while the request runs and can show its error.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel,
  pending,
  onConfirm,
  error,
  focusAfterClose,
}: ConfirmDialogProps) {
  const opener = useRef<HTMLElement | null>(null);
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => (pending ? undefined : onOpenChange(next))}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 animate-fade-in bg-scrim" />
        <AlertDialog.Content
          onOpenAutoFocus={() => {
            // Runs before focus moves in, so the active element is still the opener.
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            const target = focusAfterClose?.() ?? opener.current;
            if (target?.isConnected) {
              event.preventDefault();
              target.focus();
            }
          }}
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-1/2 rounded-panel bg-raised p-6 text-ink shadow-float sm:p-8"
        >
          <div className="animate-dialog-in">
            <AlertDialog.Title className="text-h3">{title}</AlertDialog.Title>
            <AlertDialog.Description asChild>
              <div className="mt-3 text-body text-pretty text-muted">{description}</div>
            </AlertDialog.Description>
            {error ? <div className="mt-6">{error}</div> : null}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <AlertDialog.Cancel asChild>
                <Button variant="secondary" disabled={pending}>
                  Cancel
                </Button>
              </AlertDialog.Cancel>
              <Button variant="danger" pending={pending} pendingLabel={pendingLabel} onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
