import { Button, Drawer } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Drawer
        title="紧凑 · 无遮罩"
        size="sm"
        mask={false}
        trigger={<Button>紧凑</Button>}
      >
        背景页面仍可操作。
      </Drawer>
      <Drawer title="标准 · 常规遮罩" size="md" trigger={<Button>标准</Button>}>
        默认可点击遮罩关闭。
      </Drawer>
      <Drawer
        title="宽幅 · 模糊遮罩"
        size="lg"
        mask={{ blur: true, dismissible: false }}
        trigger={<Button>宽幅</Button>}
      >
        点击遮罩不会关闭。
      </Drawer>
      <Drawer title="自定义 · 60%" size="60%" trigger={<Button>60%</Button>}>
        尺寸也可以是合法的 CSS 长度。
      </Drawer>
    </div>
  );
}
