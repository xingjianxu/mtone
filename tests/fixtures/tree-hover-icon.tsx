import React from "react";
import { createRoot } from "react-dom/client";
import { Folder, File } from "lucide-react";
import { MtoneProvider, Tree, type TreeItem } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const items: TreeItem[] = [
  { id: "icon", label: "Icon parent", icon: <Folder size={15} />, children: [{ id: "child", label: "Child" }] },
  { id: "plain", label: "Plain parent", children: [{ id: "plain-child", label: "Plain child" }] },
  { id: "leaf", label: "Icon leaf", icon: <File size={15} /> },
  { id: "empty", label: "Empty icon parent", icon: () => null, children: [{ id: "empty-child", label: "Empty child" }] },
];
createRoot(document.getElementById("root")!).render(
  <MtoneProvider locale="en">
    <button type="button">Outside</button>
    <Tree label="Hover icon" items={items} expandIconOnHover checkable showLine
      switcherIcon={({ expanded }) => <span>{expanded ? "−" : "+"}</span>} />
    <Tree label="RTL hover icon" dir="rtl" items={items} expandIconOnHover checkable showLine />
    <Tree label="Default" items={items} checkable showLine />
    <Tree label="Hidden icons" items={items} showIcon={false} expandIconOnHover />
  </MtoneProvider>,
);
