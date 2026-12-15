import React from "react";
import { createRoot } from "react-dom/client";
import { Search } from "lucide-react";
import { AdminLayout, Alert, Button, ButtonGroup, Icon, Tag, Toolbar, MtoneProvider } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const icon = <Search size={14} aria-hidden="true" />;

createRoot(document.getElementById("root")!).render(
  <MtoneProvider>
    <div style={{ display: "flex", gap: 12, direction: "rtl" }}>
      <Button iconOnly aria-label="Small icon" size="small" leftSection={icon} />
      <Button iconOnly aria-label="Medium icon" icon={icon} />
      <Button iconOnly aria-label="Large icon" size="large" rightSection={icon} />
      <Button size="sm" leftSection={icon}>
        Text with start
      </Button>
      <Button size="lg" rightSection={icon}>
        Text with end
      </Button>
    </div>
    <Button size="normal">Normal text</Button>
    {(["sm", "md", "lg"] as const).map((size) => (
      <div key={size}>
        <Button size={size} icon={<Search />}>{size} legacy</Button>
        <Button size={size} leftSection={<Search />} rightSection={<Search />}>{size} sections</Button>
        <Button size={size} iconOnly aria-label={size + " child"}><Search /></Button>
        <Button size={size} icon={<Icon icon={Search} />}>{size} mtone legacy</Button>
        <Button size={size} leftSection={<Icon icon={Search} />} rightSection={<Icon icon={Search} />}>{size} mtone sections</Button>
        <Button size={size} iconOnly aria-label={size + " mtone child"}><Icon icon={Search} /></Button>
      </div>
    ))}
    <Button size="sm" leftSection={<Search size={24} />} rightSection={<Search size={11} />}>Explicit sizes</Button>
    <Button size="lg" iconOnly aria-label="Explicit child"><Search size={24} /></Button>
    <Button size="sm" icon={<Search width={24} height={24} />}>Explicit dimensions</Button>
    <Button size="lg" leftSection={<Icon icon={Search} size="sm" />}>Mtone Icon</Button>
    <Button size="sm" leftSection={<Icon icon={Search} size="md" />} rightSection={<Icon icon={Search} size={19} />}>Explicit mtone sizes</Button>
    <Button size="sm" leftSection={<span><Icon icon={Search} /></span>}>Nested mtone icon</Button>
    <Button size="sm"><Icon icon={Search} />Body mtone icon</Button>
    <ButtonGroup size="lg"><Button icon={<Icon icon={Search} />}>Grouped mtone icon</Button></ButtonGroup>
    <Toolbar size="sm" end={<Button size="lg" icon={<Icon icon={Search} />}>Toolbar mtone icon</Button>} />
    <div style={{ "--mt-icon-size-sm": "17px" } as React.CSSProperties}>
      <Button size="sm" icon={<Icon icon={Search} />}>Themed mtone icon</Button>
    </div>
    <Icon icon={Search} label="Standalone mtone icon" />
    <Button size="sm" icon={<svg width={24} height={24} />}>Custom SVG</Button>
    <Button size="sm" icon={<span><Search /></span>}>Nested SVG</Button>
    <ButtonGroup size="lg"><Button icon={<Search />}>Grouped</Button></ButtonGroup>
    <AdminLayout>
      <AdminLayout.Header extra={<Button icon={<Search />}>Global button</Button>} />
      <AdminLayout.Content>
        <AdminLayout.HeaderActions>
          <Button icon={<Search />}>Header default</Button>
          <Button size="lg" icon={<Search />}>Header large</Button>
          <Button leftSection={<Search size={24} />}>Header explicit icon</Button>
        </AdminLayout.HeaderActions>
      </AdminLayout.Content>
    </AdminLayout>
    <Alert title="Review" onClose={() => {}}>A message</Alert>
    <Alert title="Custom dismissal" closable={{ closeIcon: icon, "aria-label": "Custom close" }} />
    <Alert title="Text dismissal" closable={{ closeIcon: "Dismiss" }} />
    <Tag closable onClose={() => {}}>Project</Tag>
    <div style={{ "--mt-control-height-md": "40px" } as React.CSSProperties}>
      <Button iconOnly aria-label="Themed icon">
        {icon}
      </Button>
    </div>
  </MtoneProvider>,
);
