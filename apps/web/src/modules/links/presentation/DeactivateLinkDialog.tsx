import { ConfirmDialog } from "@/shared/ui/patterns/ConfirmDialog";
import { Notice } from "@/shared/ui/primitives/Notice";
import { linkErrorCode } from "../domain/errors";
import type { Link } from "../domain/link";
import { linkErrorMessage } from "./link-error-copy";
import { useDeactivateLink } from "./queries";

type DeactivateLinkDialogProps = {
  /** The link to deactivate; null keeps the dialog closed. */
  link: Link | null;
  onClose: () => void;
  onDeactivated?: (link: Link) => void;
  /** See ConfirmDialog: where focus goes when the opener is gone. */
  focusAfterClose?: () => HTMLElement | null;
};

/** Deactivation is permanent (the API has no undo and stops returning the link), so it's confirmed. */
export function DeactivateLinkDialog({
  link,
  onClose,
  onDeactivated,
  focusAfterClose,
}: DeactivateLinkDialogProps) {
  const deactivate = useDeactivateLink();
  return (
    <ConfirmDialog
      open={link !== null}
      onOpenChange={(open) => {
        if (!open) {
          deactivate.reset();
          onClose();
        }
      }}
      title={link ? `Deactivate ${link.shortCode}?` : "Deactivate link?"}
      description={
        <p>
          The short link stops working for everyone, right away. This can't be undone, and the link leaves
          your list.
        </p>
      }
      focusAfterClose={focusAfterClose}
      confirmLabel="Deactivate link"
      pendingLabel="Deactivating…"
      pending={deactivate.isPending}
      error={
        deactivate.error ? (
          <Notice tone="danger" meta={`Code: ${linkErrorCode(deactivate.error)}`}>
            {linkErrorMessage(deactivate.error)}
          </Notice>
        ) : null
      }
      onConfirm={() => {
        if (!link) return;
        deactivate.mutate(link.id, {
          onSuccess: () => {
            deactivate.reset();
            onClose();
            onDeactivated?.(link);
          },
        });
      }}
    />
  );
}
