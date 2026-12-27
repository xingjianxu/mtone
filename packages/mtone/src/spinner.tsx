import { SpinIndicator } from "./spin-indicator";

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span className="mt-spinner" role="status" aria-label={label}>
      <SpinIndicator size={16} />
    </span>
  );
}
