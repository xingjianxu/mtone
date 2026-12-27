import { DocsShell } from "./docs-shell";
import { docSections } from "./demo-sections";
import { ComponentPage, type PageProps } from "./component-page";
import { GalleryPreview } from "./gallery-preview";
import { componentDocs } from "./catalog";
import { searchComponents } from "./docs-search";

export { parseRoute, type Route } from "./docs-routes";
export { docSections };
export { componentDocHref } from "./component-navigation";

const docsByName = new Map(componentDocs.map((doc) => [doc.name, doc]));
export function searchDocs(query: string) {
  return searchComponents(query).map(({ name }) => docsByName.get(name)!);
}

function StaticPage(props: PageProps) {
  return <ComponentPage {...props} sections={docSections[props.name]} />;
}

// Synchronous composition for server rendering and component tests.
export function DocsApp() {
  return <DocsShell ComponentPage={StaticPage} GalleryPreview={GalleryPreview} />;
}
