import React from "react";
import { Folder } from "lucide-react";
import { createRoot } from "react-dom/client";
import {
  AppLayout,
  Button,
  MtoneProvider,
  NavGroup,
  NavItem,
  PageLayout,
  Popover,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

function Fixture() {
  const params = new URLSearchParams(location.search);
  const resize = params.get("resize");
  const inset = params.has("inset");
  const [feedback, setFeedback] = React.useState("");
  return (
    <MtoneProvider locale="en" theme={params.has("dark") ? "dark" : "light"}>
      <AppLayout
        fullHeight={resize !== "natural"}
        contentFrame={inset ? "inset" : undefined}
        sidebarResize={
          resize
            ? {
                minWidth: 170,
                maxWidth: 310,
                separatorBordered: resize === "true",
              }
            : false
        }
        sidebarCollapsible={resize !== null}
        brand={<strong>Workspace</strong>}
        navigationLabel="Team navigation"
        navigation={
          <NavGroup label="Pages">
            {Array.from({ length: resize === "natural" ? 2 : 50 }, (_, i) => (
              <NavItem
                key={i}
                active={i === 0}
                icon={<Folder size={16} aria-hidden />}
              >
                {"Workspace navigation page " + (i + 1)}
              </NavItem>
            ))}
          </NavGroup>
        }
        account={{
          name: "Team member",
          description: "Personal workspace",
          items: [
            {
              key: "profile",
              label: "Profile",
              onSelect: () => setFeedback("Profile opened"),
            },
            { key: "settings", label: "Account settings" },
          ],
        }}
      >
        <PageLayout title="Projects">
          {inset && (
            <Popover.Menu
              side="left"
              label="Page actions"
              items={[{ key: "open", label: "Open project" }]}
              trigger={<Button>Open actions</Button>}
            />
          )}
          <output>{feedback}</output>
          <p style={{ minBlockSize: resize === "natural" ? 0 : 1100 }}>
            Projects workspace
          </p>
          <p>End of projects</p>
        </PageLayout>
      </AppLayout>
    </MtoneProvider>
  );
}
createRoot(document.getElementById("root")!).render(<Fixture />);
