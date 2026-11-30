import { Accordion, Input } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Accordion
      defaultValue={["settings"]}
      styles={{ content: { background: "var(--mt-subtle)" } }}
      items={[
        {
          value: "settings",
          label: "项目设置",
          content: (
            <Accordion
              variant="borderless"
              headingLevel={4}
              items={[
                {
                  value: "retained",
                  label: "保留草稿",
                  content: <Input aria-label="保留草稿" />,
                },
                {
                  value: "reset",
                  label: "收起重置",
                  mountStrategy: "unmount",
                  content: <Input aria-label="收起重置" />,
                },
              ]}
            />
          ),
        },
      ]}
    />
  );
}
