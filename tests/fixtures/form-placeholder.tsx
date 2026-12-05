import React from "react";
import { createRoot } from "react-dom/client";
import {
  AutoComplete, Cascader, DatePicker, Input, MtoneProvider, Select, TreeSelect,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const options = [{ value: "active", label: "Active" }];
const hint = "Choose a value";

function Fields({ theme }: { theme: "light" | "dark" | "system" }) {
  return (
    <MtoneProvider theme={theme} locale="en">
      <section data-theme-case={theme}>
        <div data-case="input"><Input placeholder={hint} /></div>
        <div data-case="textarea"><Input.TextArea placeholder={hint} /></div>
        <div data-case="auto"><AutoComplete placeholder={hint} /></div>
        <div data-case="plain">
          <Select label="Plain select" placeholder={hint} options={options} clearable showClearOption />
        </div>
        <div data-case="inline"><Select searchable placeholder={hint} options={options} /></div>
        <div data-case="popup"><Select searchable="popup" placeholder={hint} options={options} /></div>
        <div data-case="multiple"><Select mode="multiple" placeholder={hint} options={options} /></div>
        <div data-case="tags"><Select mode="tags" placeholder={hint} options={options} /></div>
        <div data-case="disabled"><Input disabled placeholder={hint} /></div>
        <div data-case="tree"><TreeSelect items={[]} placeholder={hint} /></div>
        <div data-case="cascader"><Cascader options={[]} placeholder={hint} /></div>
        <div data-case="date"><DatePicker placeholder={hint} /></div>
        <div data-case="range"><DatePicker mode="range" placeholder={hint} /></div>
        <div data-case="dates"><DatePicker mode="multiple" placeholder={hint} /></div>
        <div data-case="real-all"><Select options={[{ value: "all", label: "全部" }]} value="all" /></div>
        <div data-case="override" style={{ "--mt-placeholder-color": "#2563ad" } as React.CSSProperties}>
          <Input placeholder={hint} />
        </div>
        <input data-case="unowned" placeholder={hint} />
      </section>
    </MtoneProvider>
  );
}
createRoot(document.getElementById("root")!).render(
  <><Fields theme="light" /><Fields theme="dark" /><Fields theme="system" /></>,
);
