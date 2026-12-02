import { useState } from "react";
import {
  AdminLayout,
  BreadcrumbProvider,
  Button,
  type BreadcrumbItem,
} from "../../../packages/mtone/src";

const projects = [
  { id: "mtone", title: "组件库重构" },
  { id: "docs", title: "文档站改版" },
] as const;
type ProjectId = (typeof projects)[number]["id"];

export default function Demo() {
  // 实际项目从路由读取 projectId，从该路由的 loader 或页面数据获取标题。
  const [projectId, setProjectId] = useState<ProjectId | null>(null);
  const project = projects.find(({ id }) => id === projectId);
  const items: readonly BreadcrumbItem[] = project
    ? [
        { key: "projects", label: "项目", onClick: () => setProjectId(null) },
        { key: project.id, label: project.title },
      ]
    : [{ key: "projects", label: "项目" }];

  return (
    <BreadcrumbProvider items={items}>
      <AdminLayout>
        <AdminLayout.Header as="div" />
        <AdminLayout.Content style={{ padding: 12 }}>
          {projects.map(({ id, title }) => (
            <Button key={id} onClick={() => setProjectId(id)}>
              打开{title}
            </Button>
          ))}
        </AdminLayout.Content>
      </AdminLayout>
    </BreadcrumbProvider>
  );
}
