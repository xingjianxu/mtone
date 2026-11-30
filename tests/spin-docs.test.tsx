import { expect, test } from "vitest";
import { secondaryDocSections } from "../apps/docs/secondary-demo-registry";

test("Spin showcases each loading behavior using public API", () => {
  expect(secondaryDocSections.Spin.map(({ id }) => id)).toEqual([
    "sizes", "embedded", "delay", "indicator", "progress", "styles", "fullscreen",
  ]);
  expect(secondaryDocSections.Spin.find(({ id }) => id === "indicator")?.source).toContain("Spin.Provider");
  expect(secondaryDocSections.Spin.find(({ id }) => id === "progress")?.source).toContain('percent="auto"');
});
