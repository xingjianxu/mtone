import { Hourglass, RefreshCw } from "lucide-react";
import { Icon, Spin } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <Spin.Provider indicator={<Icon icon={RefreshCw} className="mt-spin" />}>
    <div style={{ display: "flex", gap: 20 }}>
      <Spin description="使用子树默认图标" />
      <Spin indicator={<Icon icon={Hourglass} />} description="使用实例图标" />
    </div>
  </Spin.Provider>;
}
