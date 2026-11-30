import { ArrowLeft, ArrowRight } from "lucide-react";
import { Carousel } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Carousel
      aria-label="箭头切换"
      arrows
      loop={false}
      arrowIcons={{
        previous: <ArrowLeft size={16} />,
        next: <ArrowRight size={16} />,
      }}
    >
      {["最近浏览", "本周推荐", "团队动态"].map((item, index) => (
        <article
          key={item}
          style={{
            display: "grid",
            placeItems: "center",
            minHeight: 132,
            padding: 28,
            fontWeight: 600,
            background: index % 2 ? "var(--mt-hover)" : "var(--mt-subtle)",
          }}
        >
          {item}
        </article>
      ))}
    </Carousel>
  );
}
