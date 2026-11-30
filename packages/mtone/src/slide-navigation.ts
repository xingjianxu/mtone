import * as React from "react";

export function useSlideNavigation({
  count,
  current,
  defaultCurrent = 0,
  loop = false,
  onCurrentChange,
}: {
  count: number;
  current?: number;
  defaultCurrent?: number;
  loop?: boolean;
  onCurrentChange?: (index: number) => void;
}) {
  const clamp = (value: number) =>
    Math.max(
      0,
      Math.min(count - 1, Number.isFinite(value) ? Math.trunc(value) : 0),
    );
  const [internal, setInternal] = React.useState(defaultCurrent);
  const index = clamp(current ?? internal);
  const canPrev = count > 1 && (loop || index > 0);
  const canNext = count > 1 && (loop || index < count - 1);

  function goTo(target: number) {
    const value = clamp(target);
    if (!count || value === index) return false;
    if (current === undefined) setInternal(value);
    onCurrentChange?.(value);
    return true;
  }

  function step(direction: -1 | 1) {
    const target = index + direction;
    return loop && count > 0 ? (target + count) % count : clamp(target);
  }

  return { index, canPrev, canNext, goTo, step };
}
