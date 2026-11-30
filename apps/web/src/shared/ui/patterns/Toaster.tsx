import { Toaster as Sonner } from "sonner";

/**
 * Sonner, unstyled and drawn with our tokens. Toasts are only for events whose context is gone
 * ("Link deactivated" after leaving the detail page). Everything else is inline (§6.8).
 */
export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-control bg-ink px-4 py-3 text-small text-canvas shadow-float",
          title: "text-small",
        },
      }}
    />
  );
}
