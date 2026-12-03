import { useState } from "react";
import { Ellipsis, Pencil, Plus } from "lucide-react";
import { AdminLayout, Breadcrumb, Button, Popover, Toolbar } from "@bixlab/mtone";

function WikiPage({ onAction, showPositions }: { onAction: (name: string) => void; showPositions: boolean }) {
  return (
    <>
      {showPositions && <>
      <AdminLayout.HeaderActions placement="left">
        <Button className="mt-demo-wiki-mode" variant="ghost" onClick={() => onAction("目录")}>
          目录
        </Button>
      </AdminLayout.HeaderActions>
      <AdminLayout.HeaderActions placement="center">
        <Button className="mt-demo-wiki-mode" variant="ghost" onClick={() => onAction("预览")}>
          预览
        </Button>
      </AdminLayout.HeaderActions>
      </>}
      <AdminLayout.HeaderActions>
        <Toolbar
          background="white"
          aria-label="Wiki 页面操作"
          end={<>
            <Button className="mt-demo-wiki-edit" icon={<Pencil />} onClick={() => onAction("编辑")}>
              编辑
            </Button>
            <Button variant="solid" tone="accent" icon={<Plus />} onClick={() => onAction("新建")}>
              新建
            </Button>
            <span className="mt-demo-wiki-more">
              <Popover.Menu
                align="end"
                trigger={<Button iconOnly aria-label="更多页面操作"><Ellipsis /></Button>}
                items={[{ key: "edit", label: "编辑", onSelect: () => onAction("编辑") }]}
              />
            </span>
          </>}
        />
      </AdminLayout.HeaderActions>
      <h3>团队 Wiki</h3>
    </>
  );
}

export default function Demo() {
  const [wiki, setWiki] = useState(true);
  const [message, setMessage] = useState("");
  const [showPositions, setShowPositions] = useState(false);
  return (
    <div style={{ container: "mt-demo-wiki / inline-size" }}>
      <style>{`
        .mt-demo-wiki-more { display: none; }
        @container mt-demo-wiki (inline-size < 420px) {
          .mt-demo-wiki-edit.mt-btn, .mt-demo-wiki-mode.mt-btn { display: none; }
          .mt-demo-wiki-more { display: inline-flex; }
        }
      `}</style>
      <AdminLayout>
        <AdminLayout.Header
          breadcrumb={<Breadcrumb items={[{ label: wiki ? "团队 Wiki" : "项目概览" }]} />}
          extra={<Button onClick={() => setMessage("账号")}>账号</Button>}
        />
        <AdminLayout.Content>
          {wiki ? <WikiPage onAction={setMessage} showPositions={showPositions} /> : <h3>项目概览</h3>}
          <Button onClick={() => { setWiki(!wiki); setMessage(""); }}>
            {wiki ? "切换到项目" : "返回 Wiki"}
          </Button>
          {wiki && <Button
            className="mt-demo-wiki-mode"
            aria-pressed={showPositions}
            onClick={() => setShowPositions(!showPositions)}
          >查看左中操作</Button>}
          <p role="status">{message}</p>
        </AdminLayout.Content>
      </AdminLayout>
    </div>
  );
}
