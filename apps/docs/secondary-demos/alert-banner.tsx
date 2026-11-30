import { Alert, Carousel } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Alert banner title="今晚 22:00 进行系统维护" />
      <Carousel
        loop
        autoplay={{ interval: 3500 }}
        aria-label="循环公告"
        style={{ paddingBottom: 36 }}
        dots={false}
      >
        <Alert banner tone="info" title="设计系统文档已更新" aria-live="off" />
        <Alert banner tone="success" title="文档同步已完成" aria-live="off" />
        <Alert banner title="计划维护：今晚 22:00" aria-live="off" />
      </Carousel>
    </div>
  );
}
