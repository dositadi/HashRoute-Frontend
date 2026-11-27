import { Sheet } from "./Sheet";

export function SiteFooter({ first = false }: { first?: boolean }) {
  return (
    <Sheet as="footer" tone="canvas" first={first} className="pt-8 pb-8 md:pt-10 md:pb-10">
      <p className="text-small text-muted">HashRoute · Short links you can say out loud.</p>
    </Sheet>
  );
}
