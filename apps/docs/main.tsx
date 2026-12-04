import React from "react";
import { createRoot } from "react-dom/client";
import { DocsApp } from "./docs-app";
import "@bixlab/mtone/reset.css";
import "../../packages/mtone/dist/styles.css";
import "./site.css";
createRoot(document.getElementById("root")!).render(<DocsApp />);
