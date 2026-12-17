"use client";

import * as React from "react";

export interface WatermarkFont {
  color?: string;
  fontSize?: number | `${number}`;
  fontWeight?: React.CSSProperties["fontWeight"];
  fontFamily?: string;
  fontStyle?: "normal" | "italic" | "oblique" | "none";
  textAlign?: "start" | "center" | "end" | "left" | "right";
  /** Line height in CSS pixels. Defaults to 1.4 × fontSize. */
  lineHeight?: number;
}

export interface WatermarkText {
  text: string;
  font?: WatermarkFont;
}

export type WatermarkContent =
  string | WatermarkText | readonly (string | WatermarkText)[];

export interface WatermarkProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "content"
> {
  content?: WatermarkContent;
  image?: string;
  width?: number;
  height?: number;
  rotate?: number;
  gap?: readonly [horizontal: number, vertical: number];
  offset?: readonly [left: number, top: number];
  font?: WatermarkFont;
  opacity?: number;
  zIndex?: number;
  inherit?: boolean;
  enabled?: boolean;
  onRemove?: () => void;
  onImageError?: (source: string) => void;
}

type LayerProps = Pick<
  WatermarkProps,
  | "font"
  | "width"
  | "height"
  | "rotate"
  | "gap"
  | "offset"
  | "opacity"
  | "zIndex"
  | "onRemove"
> & {
  lines: readonly (string | WatermarkText)[];
  imageSource?: string;
  followScroll?: boolean;
};
const WatermarkContext = React.createContext<LayerProps | null>(null);
const defaultInk =
  "var(--mt-watermark-ink, color-mix(in srgb, var(--mt-fg-text, #17171b) 15%, transparent))";
const guardedAttributes = [
  "class",
  "style",
  "hidden",
  "aria-hidden",
  "data-mt-watermark-overlay",
  "width",
  "height",
  "viewBox",
  "focusable",
  "transform",
  "opacity",
  "display",
  "visibility",
  "pointer-events",
];
const finite = (input: number | undefined, fallback: number) =>
  typeof input === "number" && Number.isFinite(input) ? input : fallback;

function normalizeLines(lines: LayerProps["lines"], shared?: WatermarkFont) {
  return lines.map((entry) => {
    const text = typeof entry === "string" ? entry : entry.text;
    const font = {
      ...shared,
      ...(typeof entry === "string" ? {} : entry.font),
    };
    const size = Math.max(
      1,
      finite(
        font.fontSize === undefined ? undefined : Number(font.fontSize),
        16,
      ),
    );
    return {
      text,
      size,
      height: Math.max(1, finite(font.lineHeight, size * 1.4)),
      weight: font.fontWeight ?? 400,
      family: font.fontFamily || "sans-serif",
      style:
        !font.fontStyle || font.fontStyle === "none"
          ? "normal"
          : font.fontStyle,
      align: font.textAlign ?? "center",
      color: font.color ?? defaultInk,
    };
  });
}

function measureFallback(text: string, size: number) {
  return (
    Array.from(text).reduce(
      (length, char) =>
        length +
        (/\s/u.test(char) ? 0.34 : /[\u0000-\u024f]/u.test(char) ? 0.62 : 1),
      0,
    ) * size
  );
}

function useTextWidth(
  lines: ReturnType<typeof normalizeLines>,
  enabled: boolean,
) {
  const spec = JSON.stringify(
    lines.map(({ text, size, weight, family, style }) => ({
      text,
      size,
      weight,
      family,
      style,
    })),
  );
  const [actual, setActual] = React.useState<{ spec: string; width: number }>();
  React.useEffect(() => {
    if (!enabled || typeof CanvasRenderingContext2D === "undefined") return;
    let active = true;
    const canvas = document.createElement("canvas").getContext("2d");
    if (!canvas) return;
    const rows: Pick<
      (typeof lines)[number],
      "text" | "size" | "weight" | "family" | "style"
    >[] = JSON.parse(spec);
    const measure = () => {
      if (!active) return;
      const width = Math.ceil(
        Math.max(
          0,
          ...rows.map((line) => {
            canvas.font = `${line.style} ${line.weight} ${line.size}px ${line.family}`;
            const bounds = canvas.measureText(line.text);
            return Math.max(
              bounds.width,
              bounds.actualBoundingBoxLeft + bounds.actualBoundingBoxRight,
            );
          }),
        ) + 4,
      );
      setActual((old) =>
        old?.width === width && old.spec === spec ? old : { spec, width },
      );
    };
    measure();
    document.fonts?.addEventListener("loadingdone", measure);
    return () => {
      active = false;
      document.fonts?.removeEventListener("loadingdone", measure);
    };
  }, [enabled, spec]);
  return actual?.spec === spec
    ? actual.width
    : Math.ceil(
        Math.max(
          0,
          ...lines.map((line) => measureFallback(line.text, line.size)),
        ) + 4,
      );
}

function WatermarkLayer({
  lines: contentLines,
  imageSource,
  width,
  height,
  rotate = -22,
  gap,
  offset,
  font,
  opacity,
  zIndex,
  onRemove,
  followScroll = false,
}: LayerProps) {
  const id = React.useId();
  const overlayRef = React.useRef<SVGSVGElement>(null);
  const alpha = Math.max(0, Math.min(1, finite(opacity, 1)));
  const layerOrder = Math.trunc(finite(zIndex, 9));
  const angle = finite(rotate, -22) % 360;
  const lines = React.useMemo(
    () => normalizeLines(contentLines, font),
    [contentLines, font],
  );
  const textWidth = useTextWidth(lines, !imageSource && width === undefined);
  const lineHeight = lines.reduce((height, line) => height + line.height, 0);
  const tileWidth = Math.max(1, finite(width, imageSource ? 120 : textWidth));
  const tileHeight = Math.max(
    1,
    finite(height, imageSource ? 64 : Math.ceil(lineHeight)),
  );
  const angleRadians = (angle * Math.PI) / 180;
  const sine = Math.abs(Math.sin(angleRadians));
  const cosine = Math.abs(Math.cos(angleRadians));
  const rotatedWidth = Math.ceil(tileWidth * cosine + tileHeight * sine - 1e-9);
  const rotatedHeight = Math.ceil(
    tileWidth * sine + tileHeight * cosine - 1e-9,
  );
  const horizontalGap = Math.max(0, finite(gap?.[0], 100));
  const verticalGap = Math.max(0, finite(gap?.[1], 100));
  const startX = finite(offset?.[0], horizontalGap / 2);
  const startY = finite(offset?.[1], verticalGap / 2);
  const insetX = Math.max(0, startX - horizontalGap / 2);
  const insetY = Math.max(0, startY - verticalGap / 2);
  const pitchX = rotatedWidth + horizontalGap;
  const pitchY = rotatedHeight + verticalGap;

  React.useLayoutEffect(() => {
    const host = overlayRef.current?.parentElement;
    if (!followScroll || !host) return;
    const x = "--_mt-watermark-scroll-x";
    const y = "--_mt-watermark-scroll-y";
    const update = () => {
      host.style.setProperty(x, `${host.scrollLeft}px`);
      host.style.setProperty(y, `${host.scrollTop}px`);
    };
    update();
    host.addEventListener("scroll", update, { passive: true });
    return () => {
      host.removeEventListener("scroll", update);
      host.style.removeProperty(x);
      host.style.removeProperty(y);
    };
  }, [followScroll]);

  React.useLayoutEffect(() => {
    const node = overlayRef.current;
    const host = node?.parentElement;
    if (!node || !host || typeof MutationObserver === "undefined") return;
    const expected = guardedAttributes.map(
      (attribute) => [attribute, node.getAttribute(attribute)] as const,
    );
    const observer = new MutationObserver((mutations) => {
      if (overlayRef.current !== node || !host.isConnected) return;
      let repaired = false;
      if (
        mutations.some((mutation) =>
          Array.from(mutation.removedNodes).includes(node),
        )
      ) {
        if (node.parentNode !== host) host.append(node);
        repaired = true;
      }
      for (const [attribute, value] of expected) {
        if (node.getAttribute(attribute) === value) continue;
        if (value === null) node.removeAttribute(attribute);
        else node.setAttribute(attribute, value);
        repaired = true;
      }
      if (repaired) onRemove?.();
    });
    observer.observe(host, { childList: true });
    observer.observe(node, {
      attributes: true,
      attributeFilter: guardedAttributes,
    });
    return () => {
      observer.disconnect();
      // React still owns this node when external code detached it immediately
      // before a synchronous React update.
      if (node.parentNode !== host && host.isConnected) host.append(node);
    };
  }, [alpha, layerOrder, onRemove, followScroll]);

  let rowY = (tileHeight - lineHeight) / 2;
  const markId = `${id}-mark`;
  const clipId = `${id}-clip`;
  const tileId = `${id}-tile`;
  return (
    <svg
      ref={overlayRef}
      className="mt-watermark-overlay"
      data-mt-watermark-overlay=""
      aria-hidden="true"
      focusable="false"
      width="100%"
      height="100%"
      style={{
        opacity: alpha,
        zIndex: layerOrder,
        translate: followScroll
          ? "var(--_mt-watermark-scroll-x, 0px) var(--_mt-watermark-scroll-y, 0px)"
          : undefined,
      }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect width={tileWidth} height={tileHeight} />
        </clipPath>
        <g
          id={markId}
          transform={`translate(${rotatedWidth / 2} ${rotatedHeight / 2}) rotate(${angle}) translate(${-tileWidth / 2} ${-tileHeight / 2})`}
        >
          <g clipPath={`url(#${clipId})`}>
            {imageSource ? (
              <image
                href={imageSource}
                width={tileWidth}
                height={tileHeight}
                preserveAspectRatio="xMidYMid meet"
              />
            ) : (
              lines.map((line, index) => {
                const y = rowY + line.height / 2;
                rowY += line.height;
                const x =
                  line.align === "center"
                    ? tileWidth / 2
                    : ["end", "right"].includes(line.align)
                      ? tileWidth - 2
                      : 2;
                const anchor =
                  line.align === "center"
                    ? "middle"
                    : ["end", "right"].includes(line.align)
                      ? "end"
                      : "start";
                const direction =
                  line.align === "left" || line.align === "right"
                    ? "ltr"
                    : undefined;
                return (
                  <text
                    key={index}
                    x={x}
                    data-mt-watermark-align={line.align}
                    style={
                      {
                        "--_mt-watermark-right": `${tileWidth - 2}px`,
                      } as React.CSSProperties
                    }
                    y={y}
                    textAnchor={anchor}
                    direction={direction}
                    dominantBaseline="central"
                    xmlSpace="preserve"
                    fill={line.color}
                    fontSize={line.size}
                    fontWeight={line.weight}
                    fontFamily={line.family}
                    fontStyle={line.style}
                  >
                    {line.text}
                  </text>
                );
              })
            )}
          </g>
        </g>
        <pattern
          id={tileId}
          patternUnits="userSpaceOnUse"
          x={startX}
          y={startY}
          width={pitchX * 2}
          height={pitchY * 2}
        >
          <use href={`#${markId}`} />
          <use href={`#${markId}`} x={pitchX} y={pitchY} />
        </pattern>
      </defs>
      <rect
        x={insetX}
        y={insetY}
        width="100%"
        height="100%"
        fill={`url(#${tileId})`}
      />
    </svg>
  );
}

/** @internal Used by mtone's portaled dialog primitives. */
export function WatermarkPortalLayer() {
  const configuration = React.useContext(WatermarkContext);
  return configuration ? (
    <WatermarkLayer {...configuration} followScroll />
  ) : null;
}

export function Watermark({
  content,
  image,
  children,
  width,
  height,
  rotate,
  gap,
  offset,
  font,
  opacity,
  zIndex,
  inherit = true,
  enabled = true,
  onRemove,
  onImageError,
  className,
  ...props
}: WatermarkProps) {
  const imageUrl = image?.trim();
  const [loaded, setLoaded] = React.useState<string>();
  const notifyError = React.useEffectEvent((source: string) =>
    onImageError?.(source),
  );
  React.useEffect(() => {
    if (!enabled || !imageUrl) return;
    if (/^javascript:/i.test(imageUrl)) {
      notifyError(imageUrl);
      return;
    }
    let active = true;
    const preload = new globalThis.Image();
    preload.onload = () => {
      if (active) setLoaded(imageUrl);
    };
    preload.onerror = () => {
      if (!active) return;
      setLoaded(undefined);
      notifyError(imageUrl);
    };
    preload.src = imageUrl;
    return () => {
      active = false;
      preload.onload = null;
      preload.onerror = null;
    };
  }, [enabled, imageUrl]);
  const lines = React.useMemo(
    () =>
      content === undefined
        ? []
        : typeof content === "string" || "text" in content
          ? [content]
          : content,
    [content],
  );
  const imageSource = imageUrl && loaded === imageUrl ? imageUrl : undefined;
  const configuration =
    enabled &&
    (imageSource ||
      lines.some((line) =>
        typeof line === "string" ? line.trim() : line.text.trim(),
      ))
      ? {
          lines,
          imageSource,
          font,
          width,
          height,
          rotate,
          gap,
          offset,
          opacity,
          zIndex,
          onRemove,
        }
      : null;
  return (
    <WatermarkContext.Provider value={inherit ? configuration : null}>
      <div
        {...props}
        className={["mt-watermark", className].filter(Boolean).join(" ")}
      >
        {children}
        {configuration && <WatermarkLayer {...configuration} />}
      </div>
    </WatermarkContext.Provider>
  );
}
