import { LoaderCircle } from "lucide-react";

export function SpinIndicator({ size }: { size: number | string }) {
  return <LoaderCircle aria-hidden="true" size={size} className="mt-spin" />;
}
