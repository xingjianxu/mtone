import { Typography, type LinkUnderline } from "../../../packages/mtone/src";

const styles: Array<[LinkUnderline, string]> = [
  ["none", "默认无下划线"],
  ["solid", "实线"],
  ["dotted", "点线"],
  ["dashed", "虚线"],
  ["double", "双线"],
  ["wavy", "波浪线"],
];

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      {styles.map(([underline, label]) => (
        <Typography.Link
          key={underline}
          href="#/components/Typography?section=Link"
          underline={underline === "none" ? undefined : underline}
        >
          {label}
        </Typography.Link>
      ))}
      <Typography.Link disabled>暂不可用</Typography.Link>
    </div>
  );
}
