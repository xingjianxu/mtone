/** The shared size scale for controls and layout components. */
export type ControlSize = "sm" | "md" | "lg";

export function normalizeControlSize(
  size: ControlSize | "small" | "medium" | "middle" | "large",
): ControlSize {
  if (size === "small") return "sm";
  if (size === "middle" || size === "medium") return "md";
  if (size === "large") return "lg";
  return size;
}
