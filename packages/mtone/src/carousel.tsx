import * as React from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
} from "lucide-react";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";
import { useSlideNavigation } from "./slide-navigation";

export interface CarouselAutoplay {
  interval?: number;
  progress?: boolean;
}
export interface CarouselHandle {
  goTo(index: number, options?: { animate?: boolean }): void;
  next(): void;
  prev(): void;
}
export interface CarouselProps extends React.ComponentPropsWithoutRef<"div"> {
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (index: number) => void;
  onSettledChange?: (index: number) => void;
  effect?: "slide" | "fade";
  orientation?: "horizontal" | "vertical";
  arrows?: boolean;
  dots?: boolean;
  dotPlacement?: "top" | "bottom" | "start" | "end";
  /** Use inverse indicators over a dark image or custom background. */
  indicatorTone?: "auto" | "inverse";
  autoplay?: boolean | CarouselAutoplay;
  loop?: boolean;
  swipe?: boolean;
  draggable?: boolean;
  adaptiveHeight?: boolean;
  duration?: number;
  easing?: string;
  waitForAnimation?: boolean;
  arrowIcons?: { previous?: React.ReactNode; next?: React.ReactNode };
  ref?: React.Ref<CarouselHandle>;
}

export function Carousel({
  children,
  current,
  defaultCurrent,
  onCurrentChange,
  onSettledChange,
  effect = "slide",
  orientation = "horizontal",
  arrows = false,
  dots = true,
  dotPlacement = "bottom",
  indicatorTone = "auto",
  autoplay = false,
  loop = true,
  swipe = true,
  draggable = false,
  adaptiveHeight = false,
  duration = 320,
  easing = "ease-in-out",
  waitForAnimation = false,
  arrowIcons,
  ref,
  className,
  style,
  onKeyDown,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: CarouselProps) {
  const { locale } = useMtone();
  const zh = locale === "zh";
  const slides = React.Children.toArray(children);
  const nav = useSlideNavigation({
    count: slides.length,
    current,
    defaultCurrent,
    loop,
    onCurrentChange,
  });
  const { index } = nav;
  const vertical = orientation === "vertical";
  const root = React.useRef<HTMLDivElement>(null);
  const rtl = () =>
    !vertical &&
    !!root.current &&
    getComputedStyle(root.current).direction === "rtl";
  const media = React.useCallback(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)"),
    [],
  );
  const [reduced, setReduced] = React.useState(
    () => typeof window !== "undefined" && !!media()?.matches,
  );
  const [pageHidden, setPageHidden] = React.useState(
    () => typeof document !== "undefined" && document.hidden,
  );
  React.useEffect(() => {
    const query = media();
    const update = () => setReduced(!!query?.matches);
    const visible = () => setPageHidden(document.hidden);
    update();
    visible();
    query?.addEventListener?.("change", update);
    document.addEventListener("visibilitychange", visible);
    return () => {
      query?.removeEventListener?.("change", update);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [media]);

  const ms = Number.isFinite(duration) ? Math.max(0, duration) : 320;
  const time = reduced ? 0 : ms;
  const [last, setLast] = React.useState(index);
  const [transition, setTransition] = React.useState<{
    from: number;
    direction: number;
    animate: boolean;
  }>();
  const [request, setRequest] = React.useState<{
    from: number;
    to: number;
    direction: number;
    animate: boolean;
  }>();
  const [moving, setMoving] = React.useState(false);
  const [revision, setRevision] = React.useState(0);
  if (last !== index) {
    const pending =
      request?.from === last && request.to === index ? request : undefined;
    const animate =
      (pending?.animate ?? true) && time > 0 && last < slides.length;
    setLast(index);
    setRequest(undefined);
    setTransition({
      from: last,
      direction: pending?.direction ?? Math.sign(index - last),
      animate,
    });
    setMoving(animate);
    setRevision(revision + 1);
  }
  function goTo(next: number, direction: number, animate = true) {
    if (moving && time > 0 && waitForAnimation && animate) return;
    // Normalize before recording transition metadata so it also matches external controlled state.
    if (!Number.isFinite(next)) next = 0;
    const to = Math.max(0, Math.min(slides.length - 1, Math.trunc(next)));
    if (to === index || !slides.length) return;
    setRequest({
      from: index,
      to,
      direction: direction || Math.sign(to - index),
      animate,
    });
    nav.goTo(to);
  }
  function step(direction: -1 | 1) {
    goTo(nav.step(direction), direction);
  }
  React.useImperativeHandle(ref, () => ({
    goTo: (next, options) => goTo(next, 0, options?.animate),
    next: () => step(1),
    prev: () => step(-1),
  }));
  const settled = React.useEffectEvent((value: number) =>
    onSettledChange?.(value),
  );
  React.useEffect(() => {
    if (!revision) return;
    const finish = () => {
      setMoving(false);
      settled(index);
    };
    const timer = window.setTimeout(finish, transition?.animate ? time : 0);
    return () => window.clearTimeout(timer);
  }, [revision, index, time, transition]);

  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const intervalOption =
    typeof autoplay === "object" ? autoplay.interval : undefined;
  const interval = Math.max(
    16,
    Number.isFinite(intervalOption) ? intervalOption! : 3000,
    waitForAnimation ? time + 16 : 0,
  );
  const canAutoplay = !!autoplay && nav.canNext;
  const playing =
    canAutoplay &&
    !hovered &&
    !focused &&
    !paused &&
    !pageHidden &&
    !dragging &&
    !reduced;
  const advance = React.useEffectEvent(() => step(1));
  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(advance, interval);
    return () => window.clearTimeout(timer);
  }, [playing, index, interval]);

  const pointer = React.useRef<{ id: number; x: number; y: number } | null>(
    null,
  );
  const suppressClick = React.useRef(false);
  const motion = moving && time > 0;
  const offset = (transition?.direction ?? 1) * 100;
  const ArrowPrevious = vertical ? ChevronUp : ChevronLeft;
  const ArrowNext = vertical ? ChevronDown : ChevronRight;
  const text = (localized: string, english: string) =>
    zh ? localized : english;

  return (
    <div
      {...props}
      ref={root}
      role={props.role ?? "region"}
      aria-label={
        props["aria-label"] ??
        (props["aria-labelledby"] ? undefined : text("轮播", "Carousel"))
      }
      aria-roledescription={text("轮播", "carousel")}
      className={cn("mt-carousel", className)}
      data-index={index}
      data-orientation={orientation}
      data-effect={effect}
      data-adaptive={adaptiveHeight || undefined}
      data-placement={dotPlacement}
      style={
        {
          "--mt-carousel-duration": `${time}ms`,
          "--mt-carousel-easing": easing,
          ...style,
        } as React.CSSProperties
      }
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          (event.target as HTMLElement).closest(".mt-carousel-slide")
        )
          return;
        const prev = vertical ? "ArrowUp" : rtl() ? "ArrowRight" : "ArrowLeft";
        const next = vertical
          ? "ArrowDown"
          : rtl()
            ? "ArrowLeft"
            : "ArrowRight";
        if (
          slides.length > 1 &&
          [prev, next, "Home", "End"].includes(event.key)
        ) {
          event.preventDefault();
          if (event.key === "Home") goTo(0, -1);
          else if (event.key === "End") goTo(slides.length - 1, 1);
          else step(event.key === prev ? -1 : 1);
        }
      }}
    >
      <div
        className="mt-carousel-viewport"
        tabIndex={slides.length > 1 ? 0 : undefined}
        aria-live={canAutoplay && !paused && !reduced ? "off" : "polite"}
        data-swipe={(swipe && slides.length > 1) || undefined}
        data-dragging={dragging || undefined}
        onPointerDown={(event) => {
          suppressClick.current = false;
          if (
            !event.isPrimary ||
            event.button !== 0 ||
            slides.length < 2 ||
            (event.target as Element).closest(".mt-carousel-viewport") !==
              event.currentTarget ||
            !(event.pointerType === "mouse" ? draggable : swipe)
          )
            return;
          if (
            (event.target as Element).closest(
              "button,a,input,textarea,select,[contenteditable]",
            )
          )
            return;
          pointer.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          };
          setDragging(true);
        }}
        onPointerMove={(event) => {
          const start = pointer.current;
          if (!start || start.id !== event.pointerId) return;
          const distance = vertical
            ? event.clientY - start.y
            : event.clientX - start.x;
          if (
            Math.abs(distance) >= 10 &&
            !event.currentTarget.hasPointerCapture?.(event.pointerId)
          ) {
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
        }}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            pointer.current = null;
            setDragging(false);
          }
        }}
        onPointerUp={(event) => {
          const start = pointer.current;
          if (!start || start.id !== event.pointerId) return;
          pointer.current = null;
          setDragging(false);
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          const delta = vertical ? dy : dx;
          if (
            Math.abs(delta) >= 35 &&
            Math.abs(delta) > Math.abs(vertical ? dx : dy)
          ) {
            suppressClick.current = true;
            step(delta < 0 !== rtl() ? 1 : -1);
          }
        }}
        onPointerCancel={() => {
          pointer.current = null;
          setDragging(false);
        }}
        onLostPointerCapture={() => {
          pointer.current = null;
          setDragging(false);
        }}
        onClickCapture={(event) => {
          if (suppressClick.current) {
            suppressClick.current = false;
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onDragStart={(event) => {
          if (draggable) event.preventDefault();
        }}
      >
        {slides.map((child, position) => {
          const active = position === index;
          const outgoing = motion && position === transition?.from && !active;
          const positionVar = vertical ? "0" : `${offset}%`;
          const verticalVar = vertical ? `${offset}%` : "0";
          return (
            <div
              key={
                React.isValidElement(child) ? (child.key ?? position) : position
              }
              role="group"
              aria-roledescription={text("幻灯片", "slide")}
              aria-label={text(
                `第 ${position + 1} 张，共 ${slides.length} 张`,
                `${position + 1} of ${slides.length}`,
              )}
              aria-hidden={!active || undefined}
              inert={!active}
              className="mt-carousel-slide"
              data-active={active || undefined}
              data-carousel-motion={
                outgoing ? "out" : motion && active ? "in" : undefined
              }
              style={
                {
                  "--mt-carousel-shift-x": positionVar,
                  "--mt-carousel-shift-y": verticalVar,
                } as React.CSSProperties
              }
            >
              {child}
            </div>
          );
        })}
      </div>
      {arrows && slides.length > 1 && (
        <>
          <button
            type="button"
            className="mt-carousel-arrow"
            data-side="prev"
            disabled={!nav.canPrev}
            aria-label={text("上一张", "Previous slide")}
            onClick={() => step(-1)}
          >
            {arrowIcons?.previous ?? <ArrowPrevious size={16} aria-hidden />}
          </button>
          <button
            type="button"
            className="mt-carousel-arrow"
            data-side="next"
            disabled={!nav.canNext}
            aria-label={text("下一张", "Next slide")}
            onClick={() => step(1)}
          >
            {arrowIcons?.next ?? <ArrowNext size={16} aria-hidden />}
          </button>
        </>
      )}
      {dots && slides.length > 1 && (
        <div
          className="mt-carousel-dots"
          data-tone={indicatorTone}
          role="group"
          aria-label={text("选择幻灯片", "Choose slide")}
        >
          {slides.map((_, position) => (
            <button
              type="button"
              key={position}
              aria-current={position === index ? "true" : undefined}
              aria-label={text(
                `跳转到第 ${position + 1} 张`,
                `Go to slide ${position + 1}`,
              )}
              onClick={() => goTo(position, 0)}
            >
              <span>
                {position === index &&
                  playing &&
                  typeof autoplay === "object" &&
                  autoplay.progress && (
                    <span
                      className="mt-carousel-progress"
                      key={`${index}:${interval}`}
                      style={{ animationDuration: `${interval}ms` }}
                    />
                  )}
              </span>
            </button>
          ))}
        </div>
      )}
      {!!autoplay && slides.length > 1 && !reduced && (
        <button
          type="button"
          className="mt-carousel-toggle"
          onClick={() => setPaused(!paused)}
          aria-label={
            paused
              ? text("继续播放", "Resume autoplay")
              : text("暂停播放", "Pause autoplay")
          }
        >
          {paused ? (
            <Play size={14} aria-hidden />
          ) : (
            <Pause size={14} aria-hidden />
          )}
        </button>
      )}
    </div>
  );
}
