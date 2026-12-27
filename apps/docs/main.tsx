import React from "react";
import { createRoot } from "react-dom/client";
import type { PageProps } from "./component-page";
import { loadDemoFamily } from "./demo-loaders";
import { sidebarGroups } from "./docs-groups";
import { DocsShell } from "./docs-shell";
import "@bixlab/mtone/reset.css";
import "../../packages/mtone/dist/styles.css";
import "./site.css";

// A page keeps one lazy identity for hash navigation, including form state.
const pages = new Map<string, React.ComponentType<PageProps>>();
for (const { members } of sidebarGroups) {
  for (const { name } of members) {
    pages.set(
      name,
      React.lazy(async () => {
        const [{ ComponentPage: Detail }, { composeSections }, sources] = await Promise.all([
          import("./component-page"),
          import("./compose-sections"),
          loadDemoFamily(name),
        ]);
        const sections = composeSections(sources, name)[name];
        return { default: (props: PageProps) => <Detail {...props} sections={sections} /> };
      }),
    );
  }
}
function ComponentPage(props: PageProps) {
  const Page = pages.get(props.name)!;
  return <Page {...props} />;
}

const GalleryPreview = React.lazy(() =>
  import("./gallery-preview").then(({ GalleryPreview }) => ({ default: GalleryPreview })),
);

createRoot(document.getElementById("root")!).render(
  <DocsShell ComponentPage={ComponentPage} GalleryPreview={GalleryPreview} />,
);
