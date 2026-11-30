import { Carousel } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Carousel
      aria-label="指示器进度"
      autoplay={{ interval: 3000, progress: true }}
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
