import { Carousel } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Carousel aria-label="基础轮播" indicatorTone="inverse">
      {["最近浏览", "本周推荐", "团队动态", "项目进展"].map((item) => (
        <article
          key={item}
          style={{
            display: "grid",
            placeItems: "center",
            minHeight: 152,
            padding: "20px 24px 44px",
            fontWeight: 600,
            background: "#33496f",
            color: "#f8fbff",
          }}
        >
          {item}
        </article>
      ))}
    </Carousel>
  );
}
